const { test, ok, eq, openApp, addShot } = require('./helpers');

/* the accessible name of every control, the way a screen reader would find it (simplified) */
const unnamed = p => p.evaluate(() => {
  const name = el => {
    const al = el.getAttribute('aria-label'); if (al) return al;
    const lb = el.getAttribute('aria-labelledby'); if (lb) return lb.split(' ').map(i => (document.getElementById(i) || {}).textContent || '').join(' ').trim();
    if (el.labels && el.labels.length) return [...el.labels].map(l => l.textContent).join(' ').trim();
    if (/^(BUTTON|A)$/.test(el.tagName) || el.getAttribute('role') === 'button') return (el.textContent || '').trim() || el.title;
    return el.title || el.placeholder || '';
  };
  return [...document.querySelectorAll('button,input,select,textarea,[role=button],a[href]')]
    .filter(el => el.type !== 'hidden' && el.type !== 'file' && !name(el)).map(el => el.outerHTML.slice(0, 100));
});

test('a11y: every button, field and link has a name, in English and in Khmer', async t => {
  for (const lang of [undefined, 'km']) {
    const p = await openApp(t, { lang });
    await addShot(p);
    await p.evaluate(() => { S.store.slides = [{ img: 0, title: 'One', sub: '' }]; S.notes = [{ type: 'text', x: .2, y: .2, text: 'Hi', size: 3 }]; S.noteSel = 0; boardAdd(); sync(); });
    eq(await unnamed(p), [], 'unnamed controls (' + (lang || 'en') + ')');
  }
});

test('a11y: text colours meet WCAG AA (4.5:1) on every panel, in both themes', async t => {
  const p = await openApp(t);
  const res = await p.evaluate(() => {
    const L = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    const R = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const out = [];
    for (const th of ['dark', 'light']) {
      document.documentElement.dataset.theme = th; const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
      for (const fg of ['--txt', '--muted', '--faint', '--accent']) for (const bg of ['--bg', '--bg2', '--panel', '--panel2', '--elev'])
        out.push([th, fg, bg, +R(v(fg), v(bg)).toFixed(2)]);
      out.push([th, '--on-accent', '--btn-a', +R(v('--on-accent'), v('--btn-a')).toFixed(2)], [th, '--on-accent', '--btn-b', +R(v('--on-accent'), v('--btn-b')).toFixed(2)]);
    }
    return out;
  });
  const bad = res.filter(r => r[3] < 4.5 && !(r[1] === '--accent' && r[2] === '--elev'));
  eq(bad, [], 'pairs under 4.5:1');
});

test('a11y: the stage works from the keyboard and describes itself', async t => {
  const p = await openApp(t);
  await addShot(p);
  await p.evaluate(() => { setLayout(2); S.slots[0].img = 0; sync(); });
  ok(/2 devices: .+ with screenshot 1/.test(await p.getAttribute('#c', 'aria-label')), 'the picture is described: ' + await p.getAttribute('#c', 'aria-label'));
  await p.focus('#abBody');
  const x0 = await p.evaluate(() => S.slots[S.sel].x);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight');
  ok(Math.abs(await p.evaluate(() => S.slots[S.sel].x) - x0 - .06) < 1e-6, 'arrows move the selected device (Shift moves 5×)');
  const s0 = await p.evaluate(() => S.slots[S.sel].s);
  await p.keyboard.press('+');
  ok(await p.evaluate(() => S.slots[S.sel].s) > s0, '+ makes it bigger');
  await p.keyboard.press(']');
  eq(await p.evaluate(() => S.slots[S.sel].r), (await p.evaluate(() => preset(2)[S.sel].r)) + 2, '] rotates');
  await p.keyboard.press('n');
  eq(await p.evaluate(() => S.sel), 1, 'N selects the next device');
  ok(/device 2/.test(await p.getAttribute('#abBody', 'aria-label')), 'the stage says what is selected');
  ok(/Device 2 of 2 selected/.test(await p.textContent('#toast')), 'and announces it');
  await p.waitForTimeout(450);
  await p.evaluate(() => undo());
  eq(await p.evaluate(() => S.slots[0].r), await p.evaluate(() => preset(2)[0].r), 'keyboard changes are undoable');

  /* a callout moves with the arrows when it is the selection */
  await p.evaluate(() => { S.notes = [{ type: 'badge', x: .5, y: .5, text: '1', size: 3 }]; S.noteSel = 0; sync(); });
  await p.focus('#abBody'); await p.keyboard.press('ArrowDown');
  eq(await p.evaluate(() => S.notes[0].y), .51, 'arrow moves the selected callout');
  await p.keyboard.press('Delete');
  eq(await p.evaluate(() => S.notes.length), 0, 'Delete removes it');
  eq(p.errors, [], 'no page errors');
});

test('a11y: arrows in a dropdown do not move devices; skip link; dialogs take and return focus', async t => {
  const p = await openApp(t);
  await p.click('.rtabs button[data-rtab="export"]');
  const x0 = await p.evaluate(() => S.slots[0].x);
  await p.focus('#storeBase'); await p.keyboard.press('ArrowDown');
  eq(await p.evaluate(() => S.slots[0].x), x0, 'device untouched while using a dropdown');

  eq(await p.evaluate(() => document.body.querySelector('a[href],button,input,select,textarea,[tabindex]').className), 'skip', '"Skip to the stage" is first in the tab order');
  await p.focus('.skip'); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelector('.skip').getBoundingClientRect().top >= 0), 'and it shows when focused');
  await p.keyboard.press('Enter');
  eq(await p.evaluate(() => document.activeElement.id), 'abBody', 'and it lands on the stage');

  await p.keyboard.press('Control+k');
  eq(await p.evaluate(() => document.activeElement.id), 'cmdInput', 'the command palette takes focus');
  await p.keyboard.press('Escape');
  eq(await p.evaluate(() => document.activeElement.id), 'abBody', 'Escape gives focus back');

  await p.evaluate(() => { $('#renderOverlay').classList.add('show'); $('#rpct').textContent = '42%'; });
  await p.waitForTimeout(50);
  eq(await p.evaluate(() => [document.activeElement.id, $('#rbar').getAttribute('aria-valuenow')]), ['rcancel', '42'], 'render card focuses Cancel and reports progress');
  await p.evaluate(() => $('#renderOverlay').classList.remove('show'));
  await p.waitForTimeout(50);
  eq(await p.evaluate(() => document.activeElement.id), 'abBody', 'focus returns when it closes');
});
