const { test, ok, eq, openApp, download, addShot } = require('./helpers');

test('project file: save, reset, open restores screenshots, stickers, Lottie and settings', async t => {
  const p = await openApp(t);
  await addShot(p, 'a.png');
  await p.evaluate(() => {
    S.slots = preset(2); S.n = 2; S.slots[0].img = 0; S.sel = 1;
    S.stickers = [{ u: 3, id: 'rocket', v: 'solid', c: '#ff4400', x: .3, y: .3, s: 18, r: 10 }]; stkFix();
    S.store.title = 'Persisted headline'; S.ratio = 2; addLottie(lottieSample(), 'Sample'); sync(); commit();
  });
  const f = await download(p, () => p.evaluate(() => exportProject()));
  eq(f.name, 'suum-project.suum', 'file name');
  const proj = JSON.parse(f.buf.toString());
  eq(proj.format, 'suum-project', 'format tag');
  eq(proj.images.length, 1, 'one embedded screenshot');
  eq(proj.lotties.length, 1, 'one embedded Lottie');

  await p.evaluate(() => resetAll());
  eq(await p.evaluate(() => [S.images.length, S.stickers.length, S.n]), [0, 0, 1], 'scene was reset');

  await p.setInputFiles('#projectFile', f.file);
  await p.waitForFunction(() => S.images.length === 1 && S.lotties.length === 1);
  const got = await p.evaluate(() => ({
    n: S.n, ratio: S.ratio, title: S.store.title, sticker: S.stickers.map(s => s.id + ':' + s.x), lot: S.slots[1].lot, img: S.slots[0].img,
    w: S.images[0].img.naturalWidth, toast: document.getElementById('toast').textContent,
  }));
  eq([got.n, got.ratio, got.title, got.sticker, got.lot, got.img, got.w], [2, 2, 'Persisted headline', ['rocket:0.3'], 0, 0, 300], 'restored scene');
  ok(/Opened/.test(got.toast), 'a pop-up confirms the open: ' + got.toast);
});

test('project file: a non-project file is rejected without changing the scene', async t => {
  const p = await openApp(t);
  await addShot(p, 'keep.png');
  const fs = require('fs'), path = require('path');
  const bad = path.join(__dirname, 'out', 'bad.suum'); fs.mkdirSync(path.dirname(bad), { recursive: true }); fs.writeFileSync(bad, '{"hello":"world"}');
  await p.setInputFiles('#projectFile', bad);
  await p.waitForFunction(() => /isn’t a Suum project/.test(document.getElementById('toast').textContent));
  eq(await p.evaluate(() => S.images.length), 1, 'screenshots untouched');
});
