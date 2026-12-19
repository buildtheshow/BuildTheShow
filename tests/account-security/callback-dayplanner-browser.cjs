const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const assets = path.resolve(__dirname, '../../ASSETS');
const source = fs.readFileSync(path.join(assets, 'scripts/production-workspace.js'), 'utf8');

// Exercise the actual planner in isolation, without a production account or draft writes.
const clock = source.slice(source.indexOf('  function timeToMins(t)'), source.indexOf('  function nextAuditionSlotStart'));
const controller = source.slice(source.indexOf('  function _createAudSetupController()'),
  source.indexOf('  window.BTSAuditionSetupAdd =')).replace('    return { state, types, render, load,', `
    save = () => {};
    render = () => renderDayplanner({ byDay: new Map() });
    return { callbackBreakPlan, applyCallbackMoves, state, types, render, load,`);

async function test() {
  const browser = await chromium.launch({ executablePath: process.env.BTS_CHROMIUM_EXECUTABLE });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => route.fulfill({
      contentType: 'text/html',
      body: '<div id="aud-panel-setup"><div id="aud-dayplanner-heading"></div><div id="aud-dayplanner"></div></div>',
    }));
    await page.goto('http://localhost/');
    for (const name of ['audition-setup-inline', 'audition-callback-plan']) {
      await page.addStyleTag({ path: path.join(assets, 'styles', name + '.css') });
    }
    await page.addScriptTag({ path: path.join(assets, 'scripts/time-format.js') });
    await page.evaluate(`(() => {
      const _makeAudDateBadge = () => '', _getAudDow = () => 'Saturday';
      const audSlots = {}, audSessions = [], prodFiles = [], materialFilesLoadedOnce = true;
      const characters = [{id: 'm', name: 'Mal'}], auditionSlotBookingCounts = () => ({}), showToast = console.log;
      ${clock}
      ${controller}
      window.planner = _createAudSetupController();
      window.day = {
        id: 'd', date: '2027-05-08', start: '09:00', end: '18:00', breaks: [],
        callbackCalls: ['Vocal Call', 'Mal', 'Evie', 'Jay', 'Carlos', 'Vocal Call'].map((name, i) => ({
          id: 'id' + i, type: 'group', name, preset: i === 0 || i === 5 ? 'activity' : 'role',
          roles: [name], roleName: name, activityIds: ['test'], durationMinutes: [60, 20, 20, 20, 20, 0][i],
        })),
      };
      planner.state.records = [{id: 'r', name: 'Callback', type: 'callback', mode: 'walkin', methods: ['in_person'], days: [day]}];
      planner.render();
    })()`);
    const tiles = page.locator('[data-planner-callback]');
    assert.equal(await tiles.count(), 5);
    assert.match(await tiles.last().innerText(), /11:20am/);
    assert.match(await page.locator('.callback-timeline-summary').innerText(), /Add duration/);
    await tiles.first().press('Shift+ArrowDown');
    assert.match(await tiles.first().innerText(), /Mal/);
    await page.locator('[data-planner-undo]').click();
    assert.match(await tiles.first().innerText(), /Vocal/);
    await tiles.first().dragTo(tiles.nth(2));
    assert.match(await tiles.nth(2).innerText(), /Vocal/);
    await page.setViewportSize({ width: 390, height: 820 });
    assert.ok((await tiles.first().boundingBox()).width < 390);
    await page.evaluate(() => {
      const breaks = [{start: '09:20', end: '09:35'}];
      planner.applyCallbackMoves(planner.callbackBreakPlan(day, breaks));
      day.breaks = breaks;
      planner.render();
    });
    assert.match(await tiles.nth(1).innerText(), /9:35am/);
    assert.equal(await page.evaluate(() => {
      day.callbackSessions[0].locked = true;
      return planner.callbackBreakPlan(day, [{start: '10:00', end: '10:15'}]);
    }), null);
    await page.evaluate(() => {
      day.callbackCalls[5].durationMinutes = 15;
      planner.render();
      window.day = structuredClone(day);
      planner.state.records[0].days = [day];
      planner.render();
    });
    assert.equal(await tiles.count(), 6);
    assert.match(await tiles.nth(2).innerText(), /Vocal/);
    await tiles.first().click();
    assert.equal(await page.locator('details[data-callback-session][open]').count(), 1);
    assert.deepEqual(errors, []);
    console.log('Callback Dayplanner checks passed.');
  } finally {
    await browser.close();
  }
}

test().catch(error => { console.error(error); process.exitCode = 1; });
