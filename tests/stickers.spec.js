const { test, ok, eq, openApp } = require('./helpers');

async function openEmoji(t, o) {
  const p = await openApp(t, o);
  await p.click('.rtabs button[data-ltab="emoji"]');
  await p.waitForFunction(() => document.querySelectorAll('#stkGrid .stk svg').length === 30, null, { timeout: 15000 });
  return p;
}

test('stickers: 30 animated icons load; hovering one starts its motion', async t => {
  const p = await openEmoji(t);
  const n = await p.evaluate(async () => { const b = document.querySelector('#stkGrid .stk[data-id="bell"]'); b.dispatchEvent(new PointerEvent('pointerenter')); await new Promise(r => setTimeout(r, 150)); return b.getAnimations({ subtree: true }).length; });
  ok(n > 0, 'the bell is animating: ' + n);
});

test('stickers: add, drag, resize with two fingers, delete, undo', async t => {
  const p = await openEmoji(t);
  await p.click('#stkGrid .stk[data-id="heart"]');
  await p.waitForFunction(() => S.stickers.length === 1 && JG.fdone.size > 0);
  await p.evaluate(() => { const st = S.stickers[0]; st.x = .5; st.y = .5; st.s = 14; st.r = 0; render(); });
  const at = () => p.evaluate(() => { const r = cv.getBoundingClientRect(), F = cvFit(), st = S.stickers[0]; return { x: r.left + st.x * cv.width * F.s + F.ox, y: r.top + st.y * cv.height * F.s + F.oy }; });
  let c = await at();
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 70, c.y + 90, { steps: 5 }); await p.mouse.up();
  const moved = await p.evaluate(() => [S.stickers[0].x, S.stickers[0].y]);
  ok(moved[0] > .55 && moved[1] > .55, 'dragged: ' + moved);
  c = await at();
  const pin = await p.evaluate(([cx, cy]) => {
    const body = document.getElementById('abBody'), ev = (type, id, x, y) => body.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, button: 0 }));
    const s0 = S.stickers[0].s; ev('pointerdown', 1, cx, cy); ev('pointerdown', 2, cx + 60, cy); ev('pointermove', 2, cx + 130, cy + 70); ev('pointermove', 1, cx - 10, cy - 5);
    const mid = [S.stickers[0].s, S.stickers[0].r]; ev('pointerup', 2, cx + 130, cy + 70); ev('pointerup', 1, cx - 10, cy - 5);
    return { s0, mid, clean: STKDRAG === null && STKPINCH === null };
  }, [c.x, c.y]);
  ok(pin.mid[0] > pin.s0 * 1.5 && pin.mid[1] !== 0 && pin.clean, 'pinch grows and twists: ' + JSON.stringify(pin));
  await p.keyboard.press('Delete');
  eq(await p.evaluate(() => S.stickers.length), 0, 'Delete removes the selected sticker');
  await p.evaluate(() => undo());
  eq(await p.evaluate(() => S.stickers.length), 1, 'undo brings it back');
});

test('stickers: appear in exported images and fire their sounds at the recorded times in the preview', async t => {
  const p = await openEmoji(t);
  const diff = await p.evaluate(async () => {
    S.stickers = [{ u: 1, id: 'trophy', v: 'solid', c: '#ffc83d', x: .5, y: .2, s: 20, r: 0 }]; stkFix();
    const px = async () => { const bm = await createImageBitmap(await blobOf()); const c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const x = c.getContext('2d'); x.drawImage(bm, 0, 0); return x.getImageData(Math.round(bm.width * .5) - 90, Math.round(bm.height * .2) - 90, 180, 180).data; };
    const A = await px(); const keep = S.stickers; S.stickers = []; const B = await px(); S.stickers = keep;
    let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) > 60) n++; return n;
  });
  ok(diff > 3000, 'sticker pixels in the export: ' + diff);
  const fired = await p.evaluate(async () => {
    S.stickers = ['heart', 'bell', 'trophy'].map((id, i) => ({ u: 50 + i, id, v: 'solid', c: '#f44', x: .3 + i * .2, y: .3, s: 12, r: 0 })); stkFix();
    const calls = [], orig = window.stkSound; window.stkSound = st => { calls.push(st.id); };
    S.vid.dur = 2; S.vid.playhead = 0; togglePreview(); await new Promise(r => setTimeout(r, 2300)); stopPreview(); window.stkSound = orig; return calls;
  });
  eq(fired, ['heart', 'bell', 'trophy'], 'sounds fire in order during a 2 s preview');
});

test('stickers: without a connection the app stays quiet instead of retrying every frame', async t => {
  const p = await openApp(t, { settle: 300 });
  const ctx = p.context();
  let reqs = 0;
  await ctx.unroute(/^https?:\/\/(?!127\.0\.0\.1)/);
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { if (/jsdelivr/.test(r.request().url())) reqs++; return r.abort(); });
  await p.evaluate(() => { S.liveOn = true; S.stickers = [{ u: 1, id: 'heart', v: 'solid', c: '#f44', x: .5, y: .5, s: 14, r: 0 }]; stkFix(); sync(); });
  await p.waitForTimeout(3000);
  ok(reqs <= 4, 'CDN attempts in 3 s: ' + reqs);
  ok(/Emoji library couldn/.test(await p.evaluate(() => document.getElementById('toast').textContent)), 'a pop-up explains why');
});
