const { test, ok, eq, openApp } = require('./helpers');

/* pointer events on the preview at scene fractions (fx, fy) */
async function at(p, fx, fy) {
  return p.evaluate(([fx, fy]) => { const r = cv.getBoundingClientRect(), F = cvFit(), z = VIEW.z;
    return { x: r.left + (F.ox + fx * cv.width * F.s) * z, y: r.top + (F.oy + fy * cv.height * F.s) * z }; }, [fx, fy]);
}
async function dragScene(p, a, b, steps = 6) {
  const A = await at(p, ...a), B = await at(p, ...b);
  await p.mouse.move(A.x, A.y); await p.mouse.down(); await p.mouse.move(B.x, B.y, { steps }); await p.mouse.up();
}
async function tapScene(p, fx, fy) { const A = await at(p, fx, fy); await p.mouse.click(A.x, A.y); }
const tool = (p, t) => p.evaluate(t => document.querySelector('#tools .tile[data-t="' + t + '"]').click(), t);

test('callouts: draw by dragging, then select, move and reshape them', async t => {
  const p = await openApp(t);
  await tool(p, 'highlight');
  await dragScene(p, [.1, .1], [.3, .2]);
  let n = await p.evaluate(() => S.notes[0]);
  eq(n.type, 'highlight', 'a highlight was drawn');
  ok(Math.abs(n.x - .1) < .01 && Math.abs(n.w - .2) < .01 && Math.abs(n.h - .1) < .01, 'its box follows the drag: ' + JSON.stringify(n));
  eq(await p.evaluate(() => S.imgTool), null, 'the tool turns off after one');

  await tapScene(p, .5, .9);                                   // empty spot: deselects
  eq(await p.evaluate(() => S.noteSel), -1, 'tap outside deselects');
  await dragScene(p, [.2, .15], [.25, .25]);                    // move it
  n = await p.evaluate(() => S.notes[0]);
  ok(Math.abs(n.x - .15) < .01 && Math.abs(n.y - .2) < .01, 'moved: ' + JSON.stringify(n));
  await dragScene(p, [.35, .3], [.45, .35]);                    // its corner handle resizes
  n = await p.evaluate(() => S.notes[0]);
  ok(Math.abs(n.w - .3) < .015 && Math.abs(n.h - .15) < .015, 'resized: ' + JSON.stringify(n));

  await tool(p, 'arrow');
  await dragScene(p, [.6, .2], [.8, .4]);
  await dragScene(p, [.8, .4], [.7, .6]);                       // drag the arrow head alone
  n = await p.evaluate(() => S.notes[1]);
  ok(Math.abs(n.x - .6) < .01 && Math.abs(n.x2 - .7) < .01 && Math.abs(n.y2 - .6) < .01, 'arrow head moved, tail kept: ' + JSON.stringify(n));

  await p.evaluate(() => undo());
  n = await p.evaluate(() => S.notes[1]);
  ok(Math.abs(n.x2 - .8) < .01, 'undo puts the arrow head back');
  eq(p.errors, [], 'no page errors');
});

test('callouts: text is edited in place, badges count up, Delete removes', async t => {
  const p = await openApp(t);
  await p.click('.rtabs button[data-rtab="canvas"]');
  await tool(p, 'text');
  await tapScene(p, .3, .3);
  eq(await p.evaluate(() => [S.notes[0].type, S.notes[0].text, S.notes[0].style]), ['text', 'Your text', 1], 'a label is placed');
  ok(await p.evaluate(() => !document.getElementById('noteEdit').hidden), 'the editor opens');
  await p.fill('#noteText', 'New: dark mode');
  await p.press('#noteText', 'Enter');
  eq(await p.evaluate(() => S.notes[0].text), 'New: dark mode', 'typed text is used');

  await tool(p, 'badge');
  await tapScene(p, .6, .5); await tapScene(p, .7, .6); await tapScene(p, .8, .7);
  eq(await p.evaluate(() => S.notes.filter(n => n.type === 'badge').map(n => n.text)), ['1', '2', '3'], 'badges number themselves');
  await p.evaluate(() => { S.imgTool = null; sync(); });

  await tapScene(p, .7, .6);
  eq(await p.evaluate(() => S.notes[S.noteSel].text), '2', 'tapping a badge selects it');
  await p.evaluate(() => document.activeElement.blur());
  await p.keyboard.press('Delete');
  eq(await p.evaluate(() => S.notes.map(n => n.text)), ['New: dark mode', '1', '3'], 'Delete removes the selected one');
  eq(p.errors, [], 'no page errors');
});

test('callouts: blur really blurs what is under it, and selection frames never export', async t => {
  const p = await openApp(t);
  await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 300; c.height = 650; const x = c.getContext('2d');
    x.fillStyle = '#f4efe6'; x.fillRect(0, 0, 300, 650); x.fillStyle = '#222'; x.font = 'bold 30px sans-serif';
    for (let i = 0; i < 15; i++) x.fillText('secret text ' + i, 20, 40 + i * 40);
    const bl = await new Promise(r => c.toBlob(r)); addImages([new File([bl], 'secret.png', { type: 'image/png' })]);
    await new Promise(r => { const t = setInterval(() => { if (S.images.length) { clearInterval(t); r(); } }, 30); });
  });
  const res = await p.evaluate(() => {
    const draw = () => { const c = document.createElement('canvas'), [w, h] = dim(); c.width = w; c.height = h; drawScene(c.getContext('2d'), w, h, 1, 0); return c; };
    const b = S.boxes[0] || (draw(), S.boxes[0]);
    const R = { x: (b.cx - b.w * .3) / dim()[0], y: (b.cy - b.h * .2) / dim()[1], w: b.w * .6 / dim()[0], h: b.h * .25 / dim()[1] };
    const before = draw();
    S.notes = [{ type: 'blur', x: R.x, y: R.y, w: R.w, h: R.h, color: '#fff' }]; S.noteSel = 0;
    const after = draw(), [w, h] = dim();
    const box = [Math.round(R.x * w), Math.round(R.y * h), Math.round(R.w * w), Math.round(R.h * h)];
    /* edge energy: sum of differences between neighbouring pixels inside the box */
    const edge = c => { const d = c.getContext('2d').getImageData(...box).data; let e = 0; for (let i = 4; i < d.length; i += 4) e += Math.abs(d[i] - d[i - 4]); return e; };
    return { before: edge(before), after: edge(after) };
  });
  ok(res.after < res.before * .35, 'much smoother inside the blur: ' + JSON.stringify(res));
  eq(p.errors, [], 'no page errors');
});
