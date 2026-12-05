const { test, ok, eq, openApp } = require('./helpers');

test('app: loads with the right name, icons and an installable manifest', async t => {
  const p = await openApp(t);
  eq(await p.title(), 'ស៊ុម Suum — Device Mockup Studio', 'title');
  const r = await p.evaluate(async () => {
    const link = document.querySelector('link[rel=manifest]').href, m = await (await fetch(link)).json();
    const icons = await Promise.all(m.icons.map(async i => (await fetch(new URL(i.src, link))).status));
    return { name: m.name, share: m.share_target.method + ' ' + m.share_target.enctype, icons, fav: !!document.querySelector('link[rel=icon]'), brand: document.querySelector('.brand h1').textContent };
  });
  eq([r.name, r.share, r.fav], ['ស៊ុម Suum', 'POST multipart/form-data', true], 'manifest and favicon');
  eq(r.icons, [200, 200, 200], 'icon files exist');
  ok(/Suum/.test(r.brand), 'brand text: ' + r.brand);
});

test('offline: the app opens without a connection after the first visit, and a shared image + link arrive', async t => {
  const p = await openApp(t, { w: 1200 });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(async () => (await caches.keys()).some(k => k.startsWith('suum-v')));
  const ctx = p.context();
  await ctx.setOffline(true);
  await p.reload(); await p.waitForTimeout(800);
  eq(await p.evaluate(() => typeof S === 'object' && !!document.getElementById('c')), true, 'app is up offline');
  await ctx.setOffline(false);
  const sw = await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 60; c.height = 120; c.getContext('2d').fillRect(0, 0, 60, 120);
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), fd = new FormData();
    fd.append('files', new File([blob], 'shot.png', { type: 'image/png' })); fd.append('url', 'https://example.org/x');
    const r = await fetch('./share-target', { method: 'POST', body: fd, redirect: 'manual' });
    return { type: r.type, cached: (await (await caches.open('suum-share')).keys()).length };
  });
  eq([sw.type, sw.cached], ['opaqueredirect', 1], 'share target redirected and stored the image');
  await p.goto(t.url + '?shared=1&url=https%3A%2F%2Fexample.org%2Fx'); await p.waitForTimeout(1200);
  eq(await p.evaluate(() => [S.images.map(i => i.name), document.getElementById('shotUrl').value, location.search]), [['shot.png'], 'https://example.org/x', ''], 'image and link picked up');
});

test('autosave: scene, screenshot, sticker and crop survive a reload; New scene clears it', async t => {
  const p = await openApp(t, { settle: 300 });
  await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 300; c.height = 600; c.getContext('2d').fillRect(0, 0, 300, 600);
    addImages([new File([await new Promise(r => c.toBlob(r))], 'shot.png', { type: 'image/png' })]); await new Promise(r => setTimeout(r, 400));
    S.slots[0].img = 0; S.slots[0].crop = [.12, 0, .04, 0]; S.stickers = [{ u: 7, id: 'rocket', v: 'duotone', c: '#ff7a45', x: .7, y: .2, s: 20, r: 15 }]; stkFix();
    S.store.title = 'Persist me'; S.ratio = 2; sync(); commit();
  });
  await p.waitForTimeout(1800);
  await p.reload(); await p.waitForFunction(() => S.images.length === 1, null, { timeout: 8000 });
  eq(await p.evaluate(() => [S.images[0].img.naturalWidth, S.slots[0].img, S.slots[0].crop, S.stickers.map(s => s.id + ':' + s.v), S.store.title, S.ratio]),
    [300, 0, [.12, 0, .04, 0], ['rocket:duotone'], 'Persist me', 2], 'restored');
  eq(await p.evaluate(() => document.getElementById('toast').textContent), 'Restored your last scene', 'a pop-up says so');
  await p.evaluate(() => document.getElementById('newScene').click()); await p.waitForTimeout(1500);
  eq(await p.evaluate(() => [S.images.length, S.stickers.length, S.store.title]), [0, 0, 'Your idea, framed.'], 'New scene starts blank');
});
