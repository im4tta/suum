const { test, ok, eq, openApp, tapTool } = require('./helpers');
const TOOLS = ['devices', 'screens', 'emoji', 'style', 'canvas', '3d', 'layers', 'smart', 'video', 'export'];

for (const [w, lang] of [[360, 'en'], [390, 'en'], [430, 'en'], [360, 'km'], [390, 'km']]) {
  test(`top bar: every control fits on one line at ${w}px (${lang})`, async t => {
    const p = await openApp(t, { w, touch: true, lang });
    const r = await p.evaluate(() => {
      const ids = ['undoBtn', 'redoBtn', 'resetBtn', 'focusBtn', 'th', 'lang', 'expTop'];
      const boxes = ids.map(id => { const b = document.getElementById(id).getBoundingClientRect(); return { id, l: b.left, r: b.right, w: b.width, h: b.height }; });
      let overlap = false; for (let i = 1; i < boxes.length; i++) if (boxes[i].l < boxes[i - 1].r - .5) overlap = true;
      return { bad: boxes.filter(b => b.l < 0 || b.r > innerWidth || b.w < 33 || b.h < 33).map(b => b.id), overlap, doc: document.documentElement.scrollWidth, vw: innerWidth,
        expLabel: getComputedStyle(document.querySelector('#expTop span')).display };
    });
    eq(r.bad, [], 'controls inside the screen and big enough');
    ok(!r.overlap, 'controls do not overlap');
    eq(r.doc, r.vw, 'no horizontal scroll');
    eq(r.expLabel, 'none', 'Export is icon-only on a phone');
  });
}

test('bottom nav: all ten tools open their panel, highlight, and stay visible in their rail', async t => {
  const p = await openApp(t, { w: 390, touch: true });
  for (const g of ['smart', 'export', 'canvas', 'devices', 'layers', '3d', 'style', 'video', 'screens', 'emoji', 'devices']) {
    await tapTool(p, g); await p.waitForTimeout(550);
    const r = await p.evaluate(g => {
      const e = document.querySelector('.mtabs button[data-g="' + g + '"]'), rail = e.parentElement, b = e.getBoundingClientRect(), rb = rail.getBoundingClientRect();
      const sec = document.querySelector('section[data-group="' + g + '"]');
      return { tab: document.body.dataset.tab, shown: getComputedStyle(sec).display !== 'none', pressed: e.getAttribute('aria-pressed'), inRail: b.left >= rb.left - 1 && b.right <= rb.right + 1 };
    }, g);
    eq([r.tab, r.shown, r.pressed, r.inRail], [g, true, 'true', true], 'tool ' + g);
  }
  eq(await p.evaluate(() => [...document.querySelectorAll('.mtabs button[data-g]')].map(b => b.dataset.g).sort()), [...TOOLS].sort(), 'all ten tools are in the nav');
});

test('bottom nav: the + opens the screenshot picker and is easy to hit', async t => {
  const p = await openApp(t, { w: 390, touch: true });
  const r = await p.evaluate(() => { const b = document.getElementById('mAdd').getBoundingClientRect(); return [b.width, b.height, b.left + b.width / 2, b.top + b.height / 2]; });
  ok(r[0] >= 52 && r[1] >= 52, 'size ' + r[0] + 'x' + r[1]);
  await p.evaluate(() => { window.__picked = 0; document.getElementById('file').addEventListener('click', () => { window.__picked++; }); });
  await p.mouse.click(r[2], r[3]);
  eq(await p.evaluate(() => window.__picked), 1, 'the + opens the screenshot picker');
  const mins = await p.evaluate(() => Math.min(...[...document.querySelectorAll('.mtabs .mrail button')].map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))));
  ok(mins >= 48, 'tool buttons are at least 48px: ' + mins);
});

test('phone layout: no footer bar, pop-ups sit above the nav and wrap inside the screen', async t => {
  const p = await openApp(t, { w: 390, touch: true });
  const r = await p.evaluate(() => ({ footer: getComputedStyle(document.querySelector('.statusbar')).display, navBottom: document.querySelector('.mtabs').getBoundingClientRect().bottom, vh: innerHeight, readyText: document.body.innerText.includes('Ready —') }));
  eq([r.footer, r.navBottom, r.readyText], ['none', r.vh, false], 'nav sits at the bottom edge and no status text remains');
  await p.evaluate(() => say('Emoji library couldn’t load — it needs a connection the first time you use it'));
  await p.waitForTimeout(350);
  const g = await p.evaluate(() => { const t = document.getElementById('toast').getBoundingClientRect(), f = document.getElementById('mAdd').getBoundingClientRect(); return { inside: t.left >= 0 && t.right <= innerWidth, overlapFab: t.bottom > f.top && t.top < f.bottom && t.right > f.left && t.left < f.right, shown: document.getElementById('toast').classList.contains('show') }; });
  eq(g, { inside: true, overlapFab: false, shown: true }, 'pop-up placement');
});

test('reset: tap twice to clear everything, undo brings it all back, redo re-applies', async t => {
  const p = await openApp(t, { w: 390, touch: true });
  await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 400; c.getContext('2d').fillRect(0, 0, 200, 400);
    addImages([new File([await new Promise(r => c.toBlob(r))], 'a.png', { type: 'image/png' })]);
    await new Promise(r => setTimeout(r, 400));
    S.slots = preset(2); S.n = 2; S.slots[0].img = 0; S.ratio = 2;
    S.stickers = [{ u: 1, id: 'heart', v: 'solid', c: '#f44', x: .5, y: .5, s: 14, r: 0 }]; S.notes = [{ type: 'text', x: .5, y: .5, text: 'hi', color: '#fff', size: 3 }]; stkFix(); sync(); commit();
  });
  const click = id => p.evaluate(id => document.getElementById(id).click(), id);
  await click('resetBtn');
  eq(await p.evaluate(() => [document.getElementById('resetBtn').classList.contains('armed'), S.stickers.length]), [true, 1], 'first tap only arms');
  await click('resetBtn');
  eq(await p.evaluate(() => [S.images.length, S.stickers.length, S.notes.length, S.n, S.ratio]), [0, 0, 0, 1, 1], 'second tap resets');
  await click('undoBtn'); await p.waitForTimeout(100);
  eq(await p.evaluate(() => [S.images.length, S.stickers.length, S.notes.length, S.n, S.ratio, !!S.images[0].img.naturalWidth]), [1, 1, 1, 2, 2, true], 'undo restores everything');
  eq(await p.evaluate(() => document.getElementById('redoBtn').disabled), false, 'redo is enabled after undo');
  await click('redoBtn'); await p.waitForTimeout(100);
  eq(await p.evaluate(() => [S.images.length, S.stickers.length]), [0, 0], 'redo re-applies the reset');
  await click('resetBtn'); await p.waitForTimeout(3300);
  eq(await p.evaluate(() => document.getElementById('resetBtn').classList.contains('armed')), false, 'arming times out');
});

test('phone layout: no horizontal overflow at 360px', async t => {
  const p = await openApp(t, { w: 360, touch: true });
  eq(await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), [360, 360], 'width');
});

test('phone layout: the notch and the home-indicator bar never cover the top bar or the nav', async t => {
  const p = await openApp(t, { w: 390, touch: true });
  await p.addStyleTag({ content: ':root{--sab:34px !important;--sat:47px !important}' });
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const top = document.querySelector('.topbar').getBoundingClientRect(), nav = document.querySelector('.mtabs').getBoundingClientRect();
    const btn = document.querySelector('.mtabs .mrail button').getBoundingClientRect(), t0 = document.getElementById('undoBtn').getBoundingClientRect();
    const plus = document.getElementById('mAdd').getBoundingClientRect();
    return { topH: Math.round(top.height), undoTop: Math.round(t0.top), navBottom: Math.round(nav.bottom), btnBottom: Math.round(btn.bottom), vh: innerHeight, plusBottom: Math.round(plus.bottom), doc: document.documentElement.scrollHeight };
  });
  ok(r.topH >= 58 + 47, 'top bar grows by the notch height: ' + r.topH);
  ok(r.undoTop >= 47, 'buttons start below the notch: ' + r.undoTop);
  ok(r.btnBottom <= r.vh - 34 + 1, 'nav buttons end above the home indicator: ' + r.btnBottom + ' of ' + r.vh);
  ok(r.plusBottom <= r.vh - 34, 'the + sits above it too');
  eq(r.doc, r.vh, 'the page itself does not scroll');
});
