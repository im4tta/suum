const { test, ok, eq, openApp, addShot } = require('./helpers');

test('custom colour: any colour on a device, copied to all devices', async t => {
  const p = await openApp(t);
  await p.evaluate(() => { S.slots = preset(2); S.n = 2; sync(); const i = document.getElementById('finColor'); i.value = '#2f7d5b'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  eq(await p.evaluate(() => [finOf(S.slots[0])[1], finOf(S.slots[1])[0]]), ['#2f7d5b', 'Titanium Black'], 'only the selected device changed');
  await p.evaluate(() => document.getElementById('finishAll').click());
  eq(await p.evaluate(() => S.slots.map(s => s.custom)), ['#2f7d5b', '#2f7d5b'], 'applied to all');
});

test('export size preset: exact pixel size, scale buttons disabled', async t => {
  const p = await openApp(t);
  const r = await p.evaluate(async () => {
    const e = document.getElementById('sizePreset'); e.value = '0'; e.dispatchEvent(new Event('change'));
    const bm = await createImageBitmap(await blobOf());
    return { w: bm.width, h: bm.height, label: document.getElementById('abRes').textContent, xsOff: [...document.querySelectorAll('#xs button')].every(b => b.disabled) };
  });
  eq([r.w, r.h, r.xsOff], [1320, 2868, true], 'App Store 6.9 inch');
  eq(r.label, '1320 × 2868', 'shown in the title bar');
});

test('3D: every scene preset renders without errors and keeps devices on screen', async t => {
  const p = await openApp(t);
  await p.evaluate(() => { S.slots = preset(2); S.n = 2; sync(); });
  for (const n of ['hero', 'side', 'stack', 'duo', 'flat', 'iso']) {
    const ok2 = await p.evaluate(n => { applyScene3d(n); render(); return S.d3.on === 1 && S.boxes.every(b => b && isFinite(b.cx) && b.w > 20); }, n);
    ok(ok2, 'preset ' + n);
  }
});

test('3D: two devices render independently (one has a screenshot, one a live screen)', async t => {
  const p = await openApp(t, { freeze: false });
  await addShot(p, 'red.png', '#e02020');
  await p.evaluate(() => { S.liveOn = false; S.slots = preset(2); S.n = 2; S.slots[0].live = 'clock'; S.slots[1].img = 0; S.slots.forEach(s => { s.ry = 0; s.rx = 0; s.rz = 0; s.s = .8; }); S.d3.on = 1; sync(); render(); });
  const px = await p.evaluate(() => {
    const x = cv.getContext('2d'), out = [];
    S.boxes.forEach(b => { const d = x.getImageData(Math.round(b.cx), Math.round(b.cy - b.h * .39), 1, 1).data; out.push([d[0], d[1], d[2]]); });
    return out;
  });
  const red = c => c[0] > 150 && c[1] < 90 && c[2] < 90;
  ok(red(px[1]) && !red(px[0]), 'the screenshot device shows the red band, the live one does not: ' + JSON.stringify(px));
  ok(await p.evaluate(() => !!OFF3D.cv && !!GL.scratch), 'the shared offscreen canvas and vertex buffer are in use');
});

test('easing curves start at 0, end at 1 and the selected one is highlighted', async t => {
  const p = await openApp(t);
  const r = await p.evaluate(() => {
    const out = {}; EASE_KEYS.forEach(k => { out[k] = [EASES[k](0), EASES[k](1)]; });
    document.querySelector('#ease button:nth-child(5)').click();
    return { out, curve: S.vid.curve, pressed: [...document.querySelectorAll('#ease button')].map(b => b.getAttribute('aria-pressed')) };
  });
  for (const k of Object.keys(r.out)) eq(r.out[k].map(v => Math.round(v * 1000) / 1000), [0, 1], 'curve ' + k);
  eq([r.curve, r.pressed.indexOf('true')], ['bounce', 4], 'bounce selected');
});

test('particles: deterministic for a given time and loop after the video length', async t => {
  const p = await openApp(t);
  const r = await p.evaluate(() => {
    const hash = d => { let h = 0; for (let i = 0; i < d.length; i += 7) h = (h * 31 + d[i]) | 0; return h; };
    const grab = tm => { const c = document.createElement('canvas'); c.width = 400; c.height = 500; const x = c.getContext('2d'); x.fillStyle = '#223'; x.fillRect(0, 0, 400, 500); drawFx(x, 400, 500, tm); return hash(x.getImageData(0, 0, 400, 500).data); };
    S.vid.active = 1; S.vid.dur = 4; const out = {};
    for (let ty = 1; ty <= 4; ty++) { S.fx = { type: ty, amount: 80 }; const a = grab(1000); out[FX_TYPES[ty]] = [a === grab(1000), a !== grab(2300), a === grab(5000)]; }
    return out;
  });
  for (const k of Object.keys(r)) eq(r[k], [true, true, true], k + ': same time same picture, other time differs, loops');
});

test('screenshot tools: crop, status bar and corner radius change what is drawn', async t => {
  const p = await openApp(t);
  await addShot(p, 'tools.png');
  await p.evaluate(() => { S.slots[0].img = 0; render(); });
  const shot = () => p.evaluate(() => { const b = S.boxes[0], d = cv.getContext('2d').getImageData(Math.round(b.cx - b.w * .3), Math.round(b.cy - b.h * .35), 60, 60).data; return Array.from(d).join(','); });
  const before = await shot();
  await p.evaluate(() => { const e = document.getElementById('cropT'); e.value = 12; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); });
  const cropped = await shot(); ok(cropped !== before, 'cropping the top moves the content');
  await p.evaluate(() => document.querySelectorAll('#sbar button')[1].click());
  eq(await p.evaluate(() => S.slots[0].sbar), 1, 'status bar on');
  await p.evaluate(() => { const c = document.getElementById('scorner'); c.value = 130; c.dispatchEvent(new Event('input')); c.dispatchEvent(new Event('change')); });
  eq(await p.evaluate(() => [S.slots[0].crop[0], S.slots[0].rsx]), [0.12, 1.3], 'values stored on the device');
});

test('preview zoom: wheel zooms, hit-testing stays right, 0 resets', async t => {
  const p = await openApp(t);
  const bb = await p.locator('#c').boundingBox();
  await p.mouse.move(bb.x + bb.width * .5, bb.y + bb.height * .5);
  await p.mouse.wheel(0, -500); await p.waitForTimeout(150);
  ok(await p.evaluate(() => VIEW.z) > 1.4, 'zoomed in');
  const pos = await p.evaluate(() => { const b = S.boxes[0], r = cv.getBoundingClientRect(), F = cvFit(); return { x: r.left + (b.cx * F.s + F.ox) * VIEW.z, y: r.top + (b.cy * F.s + F.oy) * VIEW.z }; });
  await p.evaluate(() => { S.sel = -1; });
  await p.mouse.click(pos.x, pos.y);
  eq(await p.evaluate(() => S.sel), 0, 'clicking the device while zoomed selects it');
  await p.keyboard.press('0');
  eq(await p.evaluate(() => VIEW.z), 1, 'reset');
});

test('undo and redo: the Redo button re-enables, and annotations are part of history', async t => {
  const p = await openApp(t);
  await p.evaluate(() => { S.notes = [{ type: 'text', x: .5, y: .5, text: 'x', color: '#fff', size: 3 }]; S.ratio = 2; commit(); S.ratio = 3; commit(); });
  await p.evaluate(() => undo());
  eq(await p.evaluate(() => [S.ratio, document.getElementById('redoBtn').disabled, S.notes.length]), [2, false, 1], 'after undo');
  await p.evaluate(() => undo());
  eq(await p.evaluate(() => S.notes.length), 0, 'annotation removed by undoing past it');
});
