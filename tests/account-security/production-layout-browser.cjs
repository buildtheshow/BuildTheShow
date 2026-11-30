const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '../..');
const origin = 'https://bts.test';
const production = '/org/test/productions/test-show';
const workspace = '/SYSTEM/Organisations/Productions/Workspace/';
const header = '.aud-visual-hero';
const cases = [
  ['Production Dashboard', production, header],
  ['Settings Dashboard', production + '/tools/settings-dashboard', header],
  ['Features', production + '/tools/settings-features', header],
  ['Plan Dashboard', production + '/tools/plan-dashboard', header],
  ['Registration Dashboard', production + '/tools/registration-dashboard', header],
  ['Audition Settings and Dayplanner', production + '/auditions/settings', '#aud-setup-heading > ' + header],
];

async function check() {
  const source = await fs.readFile(path.join(root, 'functions/_middleware.js'), 'utf8');
  const { onRequest } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  // Cover the standalone tools using the standard production header as they are added.
  const toolAssets = /^\s*"([\w-]+)",\s*"\/SYSTEM\/Organisations\/Productions\/Workspace\/([^"]+)"/gm;
  for (const [, tool, file] of source.matchAll(toolAssets)) {
    const url = production + '/tools/' + tool;
    if (cases.some(([, existing]) => existing === url)) continue;
    const markup = await fs.readFile(path.join(root, workspace, file), 'utf8');
    if (markup.includes('class="aud-visual-hero"') && !markup.includes('class="prod-content"')) {
      cases.push([tool, url, header]);
    }
  }
  const browser = await chromium.launch({ executablePath: process.env.BTS_CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage();
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname.startsWith('/ASSETS/styles/')) {
        return route.fulfill({ path: path.join(root, url.pathname) });
      }
      if (route.request().resourceType() !== 'document') return route.abort();

      const response = await onRequest({
        request: new Request(url),
        env: {
          ASSETS: {
            async fetch(asset) {
              assert.ok(asset.pathname.startsWith(workspace));
              return new Response(await fs.readFile(path.join(root, asset.pathname)), {
                headers: { 'content-type': 'text/html' },
              });
            },
          },
        },
      });
      let document = await response.text();
      // Inspect the actual production markup behind the signed-in feature check.
      const guardedPage = document.match(/id="feature-link-page">([^<]+)<\/script>/);
      if (guardedPage) document = JSON.parse(guardedPage[1]);
      document = document.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
      return route.fulfill({ status: response.status, contentType: 'text/html', body: document });
    });

    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [label, url, selector] of cases) {
        await page.goto(origin + url);
        if (selector.startsWith('#aud-setup-heading')) {
          await page.evaluate(() => {
            document.querySelector('#panel-overview').classList.remove('active');
            document.querySelector('#panel-casting').classList.add('active');
            document.querySelector('#aud-panel-overview').style.display = 'none';
            document.querySelector('#aud-panel-setup').style.display = '';
            document.querySelector('#aud-dayplanner-heading').hidden = false;
            document.querySelector('#audition-status-strip').textContent = 'Auditions hidden';
          });
        }

        const location = await page.locator(selector + ':visible').first().evaluate(node => node.getBoundingClientRect().top);
        assert.equal(location, 28, `${label} primary header at ${width}px viewport width`);
        if (selector.startsWith('#aud-setup-heading')) {
          const badge = page.locator('#audition-status-strip');
          assert.equal(await badge.evaluate(node => getComputedStyle(node).position), 'fixed');
          const badgeTop = (await badge.boundingBox()).y;
          await page.evaluate(() => {
            const spacer = document.createElement('div');
            spacer.style.height = '200vh';
            document.body.append(spacer);
            window.scrollTo(0, 200);
          });
          assert.ok(await page.evaluate(() => window.scrollY > 0));
          assert.equal((await badge.boundingBox()).y, badgeTop, `audition badge stays pinned at ${width}px`);
          await page.evaluate(() => window.scrollTo(0, 0));
          await badge.evaluate(node => { node.style.display = 'none'; });
          assert.equal((await page.locator(selector).boundingBox()).y, 28);
        }
      }
    }
    console.log(`Checked ${cases.length} production views at 28px on desktop, tablet and phone. The audition status badge floats.`);
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
