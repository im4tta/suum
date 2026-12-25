const { test, ok, eq, openApp, addShot } = require('./helpers');

/* colour of the scene canvas at a point given as fractions of the selected device's box (0,0 = its centre) */
const px = (p, i, fx, fy) => p.evaluate(([i, fx, fy]) => {
  render(); const b = S.boxes[i], x = Math.round(b.cx + fx * b.w), y = Math.round(b.cy + fy * b.h);
  const d = cv.getContext('2d').getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]];
}, [i, fx, fy]);
const isRed = c => c[0] > 180 && c[1] < 110 && c[2] < 110;

test('landscape: a wide screenshot turns its phone sideways, the right way up, and the canvas follows', async t => {
  const p = await openApp(t);
  eq(await p.evaluate(() => S.ratio), 1, 'starts on 4:5');
  await addShot(p, 'wide.png', '#d9423a', [900, 420]);
  await p.waitForTimeout(150);
  const st = await p.evaluate(() => ({ land: landOf(S.slots[0]), ratio: S.ratio, box: S.boxes[0], toast: document.querySelector('#toast').textContent }));
  ok(st.land, 'the phone turned to landscape');
  eq(st.ratio, 4, 'a lone device on a portrait canvas takes the 3:2 canvas');
  ok(st.box.w > st.box.h * 1.6, 'the device is drawn wide: ' + Math.round(st.box.w) + '×' + Math.round(st.box.h));
  ok(/landscape/.test(st.toast) && /Keep portrait/.test(st.toast), 'a pop-up says so and offers to keep portrait: ' + st.toast);
  /* the red band runs along the top of the screenshot, so it must be at the top of the turned phone, not at a side */
  ok(isRed(await px(p, 0, 0, -.40)), 'top of the screen is the top of the screenshot');
  ok(!isRed(await px(p, 0, 0, .30)), 'bottom of the screen is not');
  ok(!isRed(await px(p, 0, -.42, 0)) && !isRed(await px(p, 0, .42, 0)), 'the band is not on the sides');

  await p.click('#toast .toast-act');
  const back = await p.evaluate(() => ({ land: landOf(S.slots[0]), ratio: S.ratio }));
  eq(back, { land: false, ratio: 1 }, 'Keep portrait puts the phone and the canvas back');
  await addShot(p, 'wide2.png', '#d9423a', [900, 420]);
  await p.waitForTimeout(120);
  eq(await p.evaluate(() => { S.slots[0].img = 1; sync(); return landOf(S.slots[0]); }), false, 'another wide screenshot respects that choice');
  await addShot(p, 'tall.png', '#2a62d9');
  await p.evaluate(() => { S.slots[0].img = 2; sync(); });
  eq(await p.evaluate(() => landOf(S.slots[0])), false, 'a tall one keeps it portrait');
  await p.evaluate(() => { S.slots[0].img = 0; sync(); });
  eq(await p.evaluate(() => landOf(S.slots[0])), true, 'going back to a wide one turns it again (the shape changed)');
  eq(p.errors, [], 'no page errors');
});

test('landscape: R turns the selected device, L turns them all, undo and redo keep it; laptops stay put', async t => {
  const p = await openApp(t);
  await p.evaluate(() => setLayout(2));
  await p.focus('body');
  await p.keyboard.press('r');
  eq(await p.evaluate(() => S.slots.map(landOf)), [true, false], 'R turns only the selected device');
  await p.keyboard.press('l');
  eq(await p.evaluate(() => S.slots.map(landOf)), [true, true], 'L turns every device to landscape when one was still portrait');
  await p.keyboard.press('l');
  eq(await p.evaluate(() => S.slots.map(landOf)), [false, false], 'and back');
  await p.evaluate(() => undo());
  eq(await p.evaluate(() => S.slots.map(landOf)), [true, true], 'undo brings landscape back');
  await p.evaluate(() => { setDev(S.slots[0], 'mbp14'); S.slots[0].land = 0; sync(); });
  await p.evaluate(() => { S.sel = 0; sync(); });
  eq(await p.evaluate(() => document.querySelector('#optTurn').disabled), true, 'the Landscape switch is off for a laptop');
  await p.keyboard.press('r');
  eq(await p.evaluate(() => landOf(S.slots[0])), false, 'a laptop never turns');
  ok(/only stands one way/.test(await p.textContent('#toast')), 'and says why');
  eq(p.errors, [], 'no page errors');
});

test('landscape: selecting and the selection box follow the turned shape; older scenes with the global flip still open', async t => {
  const p = await openApp(t);
  await p.evaluate(() => { S.land = 1; render(); });
  eq(await p.evaluate(() => landOf(S.slots[0])), true, 'the old scene-wide flip still turns the device before sync');
  await p.evaluate(() => sync());
  eq(await p.evaluate(() => ({ g: S.land, d: S.slots[0].land })), { g: 0, d: 1 }, 'sync folds it into the device');
  /* a point near the left end of the wide device (outside a portrait-shaped box) selects it */
  await p.evaluate(() => { setLayout(2); S.slots.forEach(s => s.land = 1); S.sel = 1; sync(); render(); });
  const hit = await p.evaluate(() => { const b = S.boxes[0]; return hit({ x: b.cx - b.w * .44, y: b.cy }); });
  eq(hit, 0, 'the wide end of a turned device is part of it');

  await p.evaluate(() => { S.slots = [slot('i16p')]; S.n = 1; S.sel = 0; TURN.auto = false; sync(); });
  await addShot(p, 'wide.png', '#d9423a', [900, 420]);
  eq(await p.evaluate(() => landOf(S.slots[0])), false, 'with Auto-rotate off, wide screenshots leave the device alone');
  eq(p.errors, [], 'no page errors');
});
