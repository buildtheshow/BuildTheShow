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

const approvedColours = {
  blue: 'rgb(71, 106, 170)',
  purple: 'rgb(87, 46, 136)',
  green: 'rgb(118, 158, 123)',
  pink: 'rgb(202, 126, 167)',
  gold: 'rgb(239, 171, 69)',
  sky: 'rgb(116, 162, 180)',
  orange: 'rgb(221, 130, 51)',
};
const white = 'rgb(255, 255, 255)';

async function checkBrandColours(page) {
  const surfaces = [
    ['.aud-hello-workbook-heading', 'orange', 'h2'],
    ['.aud-hello-reminder', 'sky', 'p, strong'],
  ];
  for (const colour of ['blue', 'purple', 'green', 'pink', 'gold', 'sky']) {
    surfaces.push(
      [`.aud-hello-step.aud-hello-${colour} .aud-hello-step-heading`, colour, 'small, strong'],
    );
  }
  for (const [selector, colour, text] of surfaces) {
    const styles = await page.locator(selector).evaluate((element, textSelector) => ({
      fill: getComputedStyle(element).backgroundColor,
      text: [...element.querySelectorAll(textSelector)].map(node => getComputedStyle(node).color),
    }), text);
    assert.equal(styles.fill, approvedColours[colour], `${selector} uses approved ${colour}`);
    assert.ok(styles.text.length && styles.text.every(colour => colour === white), `${selector} uses white text`);
  }

  const overviewHeaders = await page.locator('.pi-overview-heading, #char-display-heading').evaluateAll(headings =>
    headings.map(heading => ({
      fill: getComputedStyle(heading).backgroundColor,
      text: getComputedStyle(heading).color,
    })));
  assert.deepEqual(overviewHeaders, [
    { fill: approvedColours.purple, text: white },
    { fill: approvedColours.green, text: white },
  ]);

  // This page fixture runs without application scripts or a signed-in session.
  for (const [kind, colour] of Object.entries({ about: 'purple', fees: 'orange', expectations: 'green', faq: 'blue' })) {
    const styles = await page.locator('#pi-builder-sections').evaluate((list, kind) => {
      list.innerHTML = `<section class="pi-builder-section" data-pi-kind="${kind}">
        <div class="pi-builder-row"><label class="aud-toggle-wrap pi-builder-visibility">
          <input type="checkbox" role="switch" checked><span class="aud-toggle-track"></span>
          <span class="pi-visibility-label">Visible</span>
        </label></div></section>`;
      const track = getComputedStyle(list.querySelector('.aud-toggle-track'));
      return {
        header: getComputedStyle(list.querySelector('.pi-builder-row')).backgroundColor,
        fill: track.backgroundColor,
        shade: track.boxShadow,
        text: getComputedStyle(list.querySelector('.pi-visibility-label')).color,
      };
    }, kind);
    assert.equal(styles.header, approvedColours[colour], `${kind} header uses approved ${colour}`);
    assert.equal(styles.fill, approvedColours[colour], `${kind} enabled switch uses approved ${colour}`);
    assert.equal(styles.text, white, `${kind} visibility label is white`);
    assert.match(styles.shade, /inset/, `${kind} switch shading is inset`);
  }
}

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
  const workspaceScript = await fs.readFile(path.join(root, 'ASSETS/scripts/production-workspace.js'), 'utf8');
  const mountDetails = workspaceScript.slice(
    workspaceScript.indexOf('  function mountPublicPageProductionDetails('),
    workspaceScript.indexOf('  function flushProductionSettings('),
  );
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
          });
        }

        const location = await page.locator(selector + ':visible').first().evaluate(node => node.getBoundingClientRect().top);
        assert.equal(location, 28, `${label} primary header at ${width}px viewport width`);
        if (selector.startsWith('#aud-setup-heading')) {
          await checkBrandColours(page);
          const steps = page.locator('.aud-hello-steps > li');
          assert.equal(await steps.count(), 6);
          const stepsPerPhase = await page.locator('.aud-hello-phase').evaluateAll(phases =>
            phases.map(phase => phase.querySelectorAll('.aud-hello-step').length));
          assert.deepEqual(stepsPerPhase, [2, 2, 2]);
          assert.deepEqual(await steps.locator('.aud-hello-step-heading small').allTextContents(),
            ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5', 'Step 6']);
          assert.equal(await steps.locator('.aud-hello-step-heading .aud-hello-step-icon').count(), 6);
          if (width === 1440) {
            const sizes = await steps.evaluateAll(cards => cards.map(card => {
              const { top, height, width } = card.getBoundingClientRect();
              return [Math.round(top), Math.round(height), Math.round(width)];
            }));
            for (let i = 0; i < sizes.length; i += 2) {
              const [first, second] = sizes.slice(i, i + 2);
              assert.ok(first[1] > 0 && first.every((value, index) => Math.abs(value - second[index]) <= 1));
              if (i > 0) assert.ok(first[0] > sizes[i - 2][0] + sizes[i - 2][1]);
            }
          }
          assert.equal(await page.locator('.aud-hello details').count(), 0);
          assert.equal(await page.locator('#aud-inner-hello input[type=checkbox]').count(), 0);
          assert.equal(await page.locator('.aud-hello-downloads button:visible').count(), 2);
          await page.addScriptTag({ content: mountDetails });
          await page.evaluate(() => window.mountPublicPageProductionDetails(true));
          const sharedAge = page.locator('#pi-production-fields #ps-age-min');
          await sharedAge.evaluate(field => { field.value = '12'; });
          assert.equal(await page.locator('#pi-production-locations #ps-locations-field').count(), 1);
          const auditionLocation = page.locator('#ps-aud-location-field');
          assert.equal(await auditionLocation.evaluate(node => getComputedStyle(node).display), 'none');
          await page.evaluate(() => window.mountPublicPageProductionDetails(false));
          assert.notEqual(await auditionLocation.evaluate(node => getComputedStyle(node).display), 'none');
          assert.equal(await page.locator('#ps-age-home #ps-age-min').inputValue(), '12');
          assert.equal(await page.locator('#ps-locations-home #ps-locations-field').count(), 1);
          const badge = page.locator('#audition-status-strip');
          await page.addScriptTag({ path: path.join(root, 'SHARED/Components/audition-status-strip.js') });
          await badge.evaluate(node => {
            node.update({ state: 'hidden', title: 'Auditions hidden', showToggle: true, toggleLabel: 'Make Auditions Live' });
            node.addEventListener('audition-status-view', () => { node.dataset.previewOpened = 'true'; });
          });
          const publish = await badge.getByRole('button', { name: 'Make Auditions Live' }).boundingBox();
          const preview = badge.getByRole('button', { name: 'Preview', exact: true });
          const previewBox = await preview.boundingBox();
          assert.ok(previewBox && publish && previewBox.x >= publish.x + publish.width, `Preview beside publish at ${width}px`);
          await preview.click();
          assert.equal(await badge.getAttribute('data-preview-opened'), 'true');
          assert.equal(await badge.getAttribute('state'), 'hidden');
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
    console.log(`Checked ${cases.length} production views at 28px on desktop, tablet and phone. The audition status badge floats. Hello! surfaces and Public Page switches use approved colours.`);
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
