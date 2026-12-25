const { test, ok, eq, openApp, addShot } = require('./helpers');

/* layout facts for the phone-sized layouts */
const layout = p => p.evaluate(() => {
  const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, r: b.right, b: b.bottom }; };
  const sec = [...document.querySelectorAll('section[data-group]')].find(s => getComputedStyle(s).display !== 'none');
  return { vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth, stage: r('.stage'), canvas: r('#c'), tabs: r('.mtabs'),
    add: r('#mAdd'), sec: sec ? (() => { const b = sec.getBoundingClientRect(); return { g: sec.dataset.group, x: b.left, w: b.width, h: b.height }; })() : null,
    sideways: document.body.classList.contains('sideways') };
});

test('ux: a phone held sideways gets the stage beside the panel and a tab rail down the side', async t => {
  for (const [w, h] of [[844, 390], [932, 430]]) {
    const p = await openApp(t, { w, h, touch: true });
    const L = await layout(p);
    ok(L.sideways, w + '×' + h + ' is recognised as a phone held sideways');
    ok(L.tabs.h > L.tabs.w * 3 && L.tabs.x <= 1, 'the tabs stand in a rail on the left: ' + JSON.stringify(L.tabs));
    ok(L.stage.r <= L.sec.x + 1, 'the stage sits left of the open panel: ' + JSON.stringify([L.stage, L.sec]));
    ok(L.canvas.b <= L.vh + 1 && L.canvas.y >= 0 && L.canvas.h > L.vh * .55, 'the whole preview is on screen and big: ' + JSON.stringify(L.canvas));
    ok(L.sw <= L.vw + 1, 'no sideways scrolling: ' + L.sw + ' > ' + L.vw);
    ok(L.add.b <= L.vh + 1, 'the + is reachable at the bottom of the rail');
    await p.click('.mtabs button[data-g="style"]');
    eq((await layout(p)).sec.g, 'style', 'a rail tab opens its panel beside the stage');
    await p.context().close();
  }
  const p = await openApp(t, { w: 390, h: 844, touch: true });
  const P = await layout(p);
  ok(!P.sideways && P.tabs.w > P.tabs.h * 3 && P.tabs.b >= P.vh - 1, 'held upright the tabs are back along the bottom');
  const D = await openApp(t, { w: 1400, h: 860 });
  eq(await D.evaluate(() => getComputedStyle(document.querySelector('.mtabs')).display), 'none', 'desktop keeps its side panels');
  eq(p.errors.concat(D.errors), [], 'no page errors');
});

test('ux: the stage title bar turns, duplicates, removes and re-screens the selected device', async t => {
  const p = await openApp(t);
  eq(await p.evaluate(() => document.querySelector('#qaDel').disabled), true, 'the last device cannot be removed');
  await p.click('#qaTurn');
  eq(await p.evaluate(() => landOf(S.slots[0])), true, 'turn');
  eq(await p.getAttribute('#qaTurn', 'aria-pressed'), 'true', 'the button shows it');
  await p.click('#qaDup');
  eq(await p.evaluate(() => [S.slots.length, S.sel, landOf(S.slots[1])]), [2, 1, true], 'duplicate selects the copy, still turned');
  await p.click('#qaDel');
  eq(await p.evaluate(() => S.slots.length), 1, 'remove');
  /* a picture through the title bar goes onto the selected device only */
  await p.evaluate(() => { setLayout(2); S.sel = 1; sync(); });
  const png = await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 650; c.getContext('2d').fillRect(0, 0, 9, 9); return c.toDataURL().split(',')[1]; });
  await p.setInputFiles('#qaFile', { name: 'pick.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await p.waitForFunction(() => S.images.length === 1);
  eq(await p.evaluate(() => S.slots.map(s => s.img)), [null, 0], 'it lands on device 2, not device 1');
  ok(/device 2/.test(await p.textContent('#toast')), 'and says where');
  await p.click('#abTitle');
  eq(await p.evaluate(() => document.body.dataset.ltab), 'devices', 'the device name opens the device list');
  eq(p.errors, [], 'no page errors');
});

test('ux: a screenshot of another kind of screen offers the matching device; picked devices show under Recent', async t => {
  const p = await openApp(t);
  await addShot(p, 'se.png', '#d9423a', [750, 1334]);
  await p.waitForTimeout(150);
  ok(/Sized for iPhone SE/.test(await p.textContent('#toast')), 'an iPhone SE shaped screenshot: ' + await p.textContent('#toast'));
  await p.click('#toast .toast-act');
  eq(await p.evaluate(() => S.slots[0].dev), 'se', 'one tap switches to the iPhone SE');

  await addShot(p, 'desk.png', '#2a62d9', [1512, 982]);
  await p.evaluate(() => { S.slots[0].img = 1; sync(); });
  await p.waitForTimeout(150);
  const tx = await p.evaluate(() => [...document.querySelectorAll('#toast .toast-act')].map(b => b.textContent));
  eq(tx, ['Use MacBook Pro 14″', 'Keep portrait'], 'a desktop screenshot offers the laptop and keeping the phone upright');
  await p.click('#toast .toast-act');
  eq(await p.evaluate(() => S.slots[0].dev), 'mbp14', 'laptop');

  await addShot(p, 'fits.png', '#2a62d9', [300, 650]);
  await p.evaluate(() => { setDev(S.slots[0], 'i16p'); S.slots[0].img = 2; sync(); });
  await p.waitForTimeout(150);
  ok(!/Use /.test(await p.textContent('#toast')), 'a screenshot that fits the device gets no suggestion');

  await p.click('.rtabs button[data-ltab="devices"]');
  await p.click('#devs .dgroup:not(#devRecent) .dcard[title="Pixel 9 Pro"]');
  await p.click('#devs .dgroup:not(#devRecent) .dcard[title="iPad Air 11″"]');
  eq(await p.evaluate(() => [...document.querySelectorAll('#devRecent .dcard')].map(b => b.title)), ['iPad Air 11″', 'Pixel 9 Pro'], 'Recent lists the devices picked from the list, newest first');
  await p.reload(); await p.waitForFunction(() => typeof S === 'object');
  eq(await p.evaluate(() => [...document.querySelectorAll('#devRecent .dcard')].map(b => b.title)), ['iPad Air 11″', 'Pixel 9 Pro'], 'and remembers them');
  await p.fill('#devSearch', 'pixel');
  eq(await p.evaluate(() => getComputedStyle(document.querySelector('#devRecent')).display), 'none', 'searching hides Recent so nothing shows twice');
  eq(p.errors, [], 'no page errors');
});

test('ux: Khmer pop-ups translate each part of a combined message', async t => {
  const p = await openApp(t, { lang: 'km' });
  await addShot(p, 'wide.png', '#d9423a', [900, 420]);
  await p.waitForTimeout(250);
  const tx = await p.textContent('#toast');
  ok(/ផ្ដេក/.test(tx) && /រក្សាបញ្ឈរ/.test(tx) && !/turned|Keep/.test(tx), 'translated: ' + tx);
  eq(p.errors, [], 'no page errors');
});
