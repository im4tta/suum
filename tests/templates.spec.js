const { test, ok, eq, openApp, addShot } = require('./helpers');

test('templates: every card gets a live preview, and drawing them leaves the scene untouched', async t => {
  const p = await openApp(t);
  await addShot(p, 'mine.png');
  await p.evaluate(() => { S.notes = [{ type: 'badge', x: .5, y: .5, text: '7', color: '#f00', size: 3 }]; S.store.title = 'Keep me'; sync(); commit(); });
  const before = await p.evaluate(() => snap() + JSON.stringify(S.vid));
  await p.click('.rtabs button[data-rtab="smart"]');
  await p.waitForFunction(() => [...document.querySelectorAll('#templates .tpl canvas')].every(c => c.width > 1));
  const cards = await p.evaluate(() => [...document.querySelectorAll('#templates .tpl')].map(b => {
    const c = b.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4 * 37) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); }
    return { name: b.textContent, w: c.width, h: c.height, range: hi - lo };
  }));
  eq(cards.length, 16, 'sixteen templates');
  ok(cards.every(c => c.range > 30), 'every preview has a real picture: ' + JSON.stringify(cards.filter(c => c.range <= 30)));
  const hero = cards.find(c => c.name === 'Store hero');
  ok(Math.abs(hero.w / hero.h - 1320 / 2868) < .02, 'previews use the template’s own shape: ' + hero.w + 'x' + hero.h);
  eq(await p.evaluate(() => snap() + JSON.stringify(S.vid)), before, 'previews leave the scene exactly as it was');

  await p.evaluate(() => document.querySelector('#tplCat button:nth-child(2)').click());
  eq(await p.evaluate(() => [...document.querySelectorAll('#templates .tpl')].filter(b => !b.hidden).map(b => b.textContent)),
    ['Store hero', 'Store tilt', 'Store pair', 'Play feature'], 'the Store filter');
  eq(p.errors, [], 'no page errors');
});

test('templates: applying one sets its size and keeps your screens; Undo goes back', async t => {
  const p = await openApp(t);
  await addShot(p, 'a.png'); await addShot(p, 'b.png');
  await p.evaluate(() => { S.slots[0].img = 1; sync(); commit(); });
  await p.click('.rtabs button[data-rtab="smart"]');
  await p.evaluate(() => [...document.querySelectorAll('#templates .tpl')].find(b => b.textContent === 'Store pair').click());
  eq(await p.evaluate(() => [S.target, S.store.on, S.n, S.slots.map(s => s.img)]), [[1320, 2868], 1, 2, [1, 1]], 'size, headline and the chosen screenshot on both phones');
  await p.evaluate(() => [...document.querySelectorAll('#templates .tpl')].find(b => b.textContent === 'Product Hunt').click());
  eq(await p.evaluate(() => [S.target, S.slots[0].dev, S.slots[0].img]), [[1270, 760], 'mbp16', 1], 'switching templates keeps the screens');
  await p.evaluate(() => { undo(); undo(); });
  eq(await p.evaluate(() => [S.target, S.n, S.store.on]), [null, 1, 0], 'undo restores the original scene');
});

test('browser frames show the screenshot (screen corner radius was missing)', async t => {
  const p = await openApp(t);
  await addShot(p, 'site.png', '#d9423a');
  for (const dev of ['br', 'brw']) {
    const px = await p.evaluate(dev => { S.slots[0].dev = dev; S.slots[0].img = 0; S.dark = 1; sync(); render();
      const b = S.boxes[0], d = cx.getImageData(Math.round(b.cx + b.w * .46), Math.round(b.cy + b.h * .1), 1, 1).data; return [d[0], d[1], d[2]]; }, dev);
    ok(px[0] > 200 && px[1] > 200, dev + ': screenshot visible in the window, got ' + px);
  }
});
