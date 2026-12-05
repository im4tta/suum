const { test, ok, eq, openApp, addShot } = require('./helpers');

test('performance: a static scene barely re-renders, a live one does, a hidden tab not at all', async t => {
  const p = await openApp(t, { freeze: false });
  await addShot(p, 'a.png');
  const n = await p.evaluate(async () => {
    let c = 0; const orig = window.render; window.render = function () { c++; return orig.apply(this, arguments); };
    S.liveOn = true; S.slots[0].img = 0; sync();
    c = 0; await new Promise(r => setTimeout(r, 2000)); const still = c;
    S.slots[0].img = null; S.slots[0].live = 'clock'; c = 0; await new Promise(r => setTimeout(r, 2000)); const live = c;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); c = 0; await new Promise(r => setTimeout(r, 1200)); const hidden = c;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); window.render = orig; return { still, live, hidden };
  });
  ok(n.still <= 8, 'static scene renders in 2 s: ' + n.still);
  ok(n.live >= 20, 'live scene renders in 2 s: ' + n.live);
  eq(n.hidden, 0, 'hidden tab renders');
});
