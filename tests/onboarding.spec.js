const { test, ok, eq, openApp } = require('./helpers');

test('guide: shows once for a new visitor, highlights the right controls, and can be skipped', async t => {
  const p = await openApp(t, { tour: true, w: 1300 });
  await p.waitForSelector('#tour:not([hidden])');
  eq(await p.textContent('#tourStep'), '1 / 3', 'first step');
  await p.click('#tourNext');
  eq(await p.evaluate(() => document.getElementById('drop').classList.contains('tour-hl')), true, 'desktop step 2 highlights the drop bar');
  await p.click('#tourNext');
  eq(await p.evaluate(() => document.getElementById('expTop').classList.contains('tour-hl')), true, 'step 3 highlights Export');
  eq(await p.textContent('#tourNext'), 'Done', 'last step says Done');
  await p.click('#tourNext');
  eq(await p.evaluate(() => [document.getElementById('tour').hidden, localStorage.getItem('fk-tour'), document.querySelectorAll('.tour-hl').length]), [true, '1', 0], 'finished, remembered, highlight removed');
  await p.reload(); await p.waitForTimeout(1200);
  eq(await p.evaluate(() => document.getElementById('tour').hidden), true, 'not shown again');
  await p.evaluate(() => document.getElementById('replayTour').click());
  eq(await p.evaluate(() => document.getElementById('tour').hidden), false, 'can be replayed');
  await p.keyboard.press('Escape');
  eq(await p.evaluate(() => document.getElementById('tour').hidden), true, 'Escape closes it');
});

test('guide: on a phone it points at the + button and the sample scene loads', async t => {
  const p = await openApp(t, { tour: true, w: 390, touch: true });
  await p.waitForSelector('#tour:not([hidden])');
  await p.click('#tourSample');
  await p.waitForFunction(() => S.lotties.length === 1);
  eq(await p.evaluate(() => [S.slots[0].dev, S.slots[0].lot, S.fx.type, document.getElementById('mAdd').classList.contains('tour-hl')]), ['i18p', 0, 1, true], 'sample scene + step 2 highlights +');
  const b = await p.evaluate(() => { const t = document.getElementById('tour').getBoundingClientRect(), n = document.querySelector('.mtabs').getBoundingClientRect(); return t.bottom <= n.top && t.left >= 0 && t.right <= innerWidth; });
  ok(b, 'the card sits above the nav inside the screen');
});

test('guide: not shown when a saved scene is restored', async t => {
  const p = await openApp(t, { tour: true });
  await p.waitForSelector('#tour:not([hidden])');
  await p.click('#tourSkip');
  await p.evaluate(() => { S.store.title = 'Come back to me'; commit(); });
  await p.waitForTimeout(1800);
  await p.evaluate(() => localStorage.removeItem('fk-tour'));
  await p.reload(); await p.waitForTimeout(1800);
  eq(await p.evaluate(() => [S.store.title, document.getElementById('tour').hidden]), ['Come back to me', true], 'restored scene, no guide');
});
