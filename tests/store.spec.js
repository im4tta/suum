const { test, ok, eq, openApp, download, addShot, zipEntries, pngSize } = require('./helpers');

test('store: one headline exports every picked size at the exact pixels', async t => {
  const p = await openApp(t);
  await addShot(p, 'one.png');
  await p.evaluate(() => { S.slots[0].img = 0; S.store.title = 'Design mockups in seconds'; S.store.sub = 'Free and private'; S.store.sizes = [0, 3, 4, 5]; sync(); });
  const z = await download(p, () => p.evaluate(() => storeZip()));
  const e = zipEntries(z.buf);
  eq(e.length, 4, 'one image per size');
  const sizes = e.map(x => { const s = pngSize(x.data); return s.w + 'x' + s.h; }).sort();
  eq(sizes, ['1080x1920', '1270x760', '1320x2868', '1600x900'], 'exact pixel sizes');
  const after = await p.evaluate(() => [S.target, S.store.on]);
  eq(after, [null, 0], 'settings restored after export');
});

test('store set: slides export a folder per size with one image per slide', async t => {
  const p = await openApp(t);
  for (const [n, c] of [['a.png', '#d9423a'], ['b.png', '#2f7d5b'], ['c.png', '#3b6ba3']]) await addShot(p, n, c);
  await p.evaluate(() => { S.slots[0].img = 0; S.store.sizes = [0, 5]; sync(); });
  await p.click('.rtabs button[data-rtab="export"]');
  await p.evaluate(() => document.getElementById('slidesFromShots').click());
  eq(await p.evaluate(() => S.store.slides.length), 3, 'one slide per screenshot');
  await p.evaluate(() => { S.store.slides[0].title = 'Add shots fast'; S.store.slides[1].title = 'Pick any device'; S.store.slides[2].title = 'Export all sizes'; sync(); });
  const before = await p.evaluate(() => [S.store.title, S.slots[0].img]);
  const z = await download(p, () => p.evaluate(() => storeZip()));
  const names = zipEntries(z.buf).map(x => x.name).sort();
  eq(names.length, 6, '2 sizes x 3 slides');
  ok(names.includes('suum-store/app-store-iphone-6-9-1320x2868/01-add-shots-fast.png'), 'folder/slide naming: ' + names[0]);
  ok(names.includes('suum-store/google-play-phone-1080x1920/03-export-all-sizes.png') === false, 'only picked sizes');
  ok(names.includes('suum-store/x-twitter-post-1600x900/03-export-all-sizes.png'), 'second size folder');
  const sizes = new Set(zipEntries(z.buf).map(x => { const s = pngSize(x.data); return s.w + 'x' + s.h; }));
  eq([...sizes].sort(), ['1320x2868', '1600x900'], 'image sizes');
  eq(await p.evaluate(() => [S.store.title, S.slots[0].img]), before, 'headline and screenshot restored after export');
});

test('store set: removing a screenshot keeps the slides pointing at the right images', async t => {
  const p = await openApp(t);
  for (const n of ['a.png', 'b.png', 'c.png']) await addShot(p, n);
  await p.evaluate(() => { S.store.slides = S.images.map((im, i) => ({ img: i, title: 'T' + i, sub: '' })); removeShot(0); });
  eq(await p.evaluate(() => S.store.slides.map(s => s.title + ':' + s.img)), ['T1:0', 'T2:1'], 'slides re-pointed');
});
