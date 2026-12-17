const path = require('path');
const { spawnSync } = require('child_process');
const { test, ok, eq, openApp, download, gifInfo } = require('./helpers');

/* two very different shots: a red background, then a blue one (no devices, so the colour is easy to read) */
async function twoShots(p, tr = 'fade') {
  await p.evaluate(tr => {
    S.slots.forEach(s => { s.hidden = 1; }); S.bg = -1; S.a = S.b = '#e02020'; sync(); boardAdd();
    S.a = S.b = '#2040e0'; sync(); boardAdd();
    S.board.shots[0].dur = 2; S.board.shots[1].dur = 2; S.board.shots[1].tr = tr; renderBoard();
  }, tr);
}
const colourAt = (p, T, x = 80) => p.evaluate(async ([T, x]) => {
  const c = document.createElement('canvas'); c.width = 160; c.height = 90;
  await drawBoardAt(c.getContext('2d'), 160, 90, T, true);
  const d = c.getContext('2d').getImageData(x, 45, 1, 1).data; return [d[0], d[1], d[2]];
}, [T, x]);
const red = c => c[0] > 150 && c[2] < 90, blue = c => c[2] > 150 && c[0] < 90;

test('storyboard: shots play in order with a real transition, and the editor is left as it was', async t => {
  const p = await openApp(t);
  await twoShots(p, 'fade');
  eq(await p.evaluate(() => [S.board.shots.length, boardDur(), document.querySelectorAll('#boardList .shot-row').length]), [2, 4, 2], 'two shots, 4 s, listed');
  const editor = await p.evaluate(() => snap());
  const a = await colourAt(p, .5), mid = await colourAt(p, 2.25), b = await colourAt(p, 3.5);
  ok(a[0] > 180 && a[2] < 80, 'shot 1 is red: ' + a);
  ok(b[2] > 180 && b[0] < 80, 'shot 2 is blue: ' + b);
  ok(mid[0] > 60 && mid[2] > 60, 'half-way through the fade both show: ' + mid);
  eq(await p.evaluate(() => snap()), editor, 'drawing storyboard frames leaves the editor untouched');

  await p.evaluate(() => { S.board.shots[1].tr = 'cut'; });
  const cut = await colourAt(p, 2.1);
  ok(cut[2] > 180 && cut[0] < 80, 'a cut switches at once: ' + cut);
  for (const tr of ['slide', 'wipe']) {
    await p.evaluate(tr => { S.board.shots[1].tr = tr; }, tr);
    const L = await colourAt(p, 2.25, 30), R = await colourAt(p, 2.25, 130);
    ok(tr === 'slide' ? red(L) && blue(R) : blue(L) && red(R), tr + ': half way, one half of each shot: ' + L + ' / ' + R);
  }
  await p.evaluate(() => { S.board.shots[1].tr = 'zoom'; });
  const z = await colourAt(p, 2.25);
  ok(!red(z) && !blue(z), 'zoom cross-fades: ' + z);
  eq(p.errors, [], 'no page errors');
});

test('storyboard: edit a shot, reorder, undo, and the live preview stops on a tap', async t => {
  const p = await openApp(t);
  await twoShots(p);
  await p.evaluate(() => boardLoad(0));
  eq(await p.evaluate(() => S.a), '#e02020', 'Edit puts shot 1 in the editor');
  await p.evaluate(() => { S.a = S.b = '#20c040'; sync(); boardUpdate(0); });
  const g = await colourAt(p, .5);
  ok(g[1] > 150 && g[0] < 80, 'Update saved the new look: ' + g);
  await p.evaluate(() => document.querySelector('#boardList .shot-row:nth-child(1) [data-a=down]').click());
  const first = await colourAt(p, .5);
  ok(first[2] > 180, 'moved down: shot 1 is now the blue one: ' + first);
  await p.evaluate(() => undo());
  const back = await colourAt(p, .5);
  ok(back[1] > 150, 'undo restores the order: ' + back);

  await p.evaluate(() => { S.liveOn = true; boardPlay(); });
  ok(await p.evaluate(() => BOARD.playing && !sceneIdle()), 'preview playing');
  await p.waitForTimeout(300);
  const box = await p.$('#c'), bb = await box.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
  eq(await p.evaluate(() => BOARD.playing), false, 'a tap on the stage stops it');
  eq(p.errors, [], 'no page errors');
});

test('storyboard: MP4 has the full length and each shot in its place; GIF too; it survives a project file', async t => {
  const p = await openApp(t);
  await twoShots(p, 'cut');
  if (await p.evaluate(() => !!window.VideoEncoder)) {
    await p.evaluate(() => { S.vid.fps = 15; });
    const v = await download(p, () => p.evaluate(() => { exportMp4({ board: true }); }));
    eq(v.name, 'suum-storyboard.mp4', 'file name');
    if (spawnSync('ffprobe', ['-version']).status === 0) {
      const dur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v.file]).stdout.toString();
      ok(Math.abs(dur - 4) < .2, 'four seconds long: ' + dur);
      const px = s => { const o = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(s), '-i', v.file, '-frames:v', '1', '-vf', 'crop=2:2:iw/2:ih/2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout; return [o[0], o[1], o[2]]; };
      const r = px(1), b = px(3);
      ok(r[0] > 180 && r[2] < 80, 'red at 1 s: ' + r);
      ok(b[2] > 180 && b[0] < 80, 'blue at 3 s: ' + b);
    }
    await p.waitForFunction(() => !MP4.busy);
  }
  const g = await download(p, () => p.evaluate(() => { exportGif({ board: true }); }));
  eq(g.name, 'suum-storyboard.gif', 'GIF name');
  ok(gifInfo(g.buf).frames >= 30, 'GIF frames: ' + gifInfo(g.buf).frames);
  await p.waitForFunction(() => !GIF.busy);

  const f = await download(p, () => p.evaluate(() => exportProject()));
  await p.evaluate(() => resetAll());
  eq(await p.evaluate(() => S.board.shots.length), 0, 'reset clears the storyboard');
  await p.setInputFiles('#projectFile', f.file);
  await p.waitForFunction(() => S.board.shots.length === 2);
  const b2 = await colourAt(p, 3);
  ok(b2[2] > 180, 'reopened storyboard plays: ' + b2);
  eq(p.errors, [], 'no page errors');
});
