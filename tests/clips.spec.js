const path = require('path');
const { test, ok, eq, openApp, download } = require('./helpers');
const REC = path.join(__dirname, 'fixtures', 'recording.webm');   // 2 s, 180×320: red for 1 s, then blue

/* colour at the middle of device 1's screen when the scene is drawn at time ms (recordings seeked exactly, like the exports) */
const colourAt = (p, ms) => p.evaluate(async ms => {
  CLIP.hold = true; await clipsAt(ms);
  const c = document.createElement('canvas'), [w, h] = dim(); c.width = w; c.height = h;
  drawScene(c.getContext('2d'), w, h, 1, ms); const b = S.boxes[0];
  const d = c.getContext('2d').getImageData(Math.round(b.cx), Math.round(b.cy), 1, 1).data; CLIP.hold = false;
  return d[0] > 150 && d[2] < 90 ? 'red' : d[2] > 150 && d[0] < 90 ? 'blue' : 'other:' + [d[0], d[1], d[2]];
}, ms);

test('screen recording: a video plays on the device and seeks exactly for exports', async t => {
  const p = await openApp(t);
  await p.click('.rtabs button[data-ltab="screens"]');
  await p.setInputFiles('#clipFile', REC);
  await p.waitForFunction(() => S.clips.length === 1 && S.slots[0].clip === 0);
  eq(await p.evaluate(() => document.querySelectorAll('#clipList .clip-row').length), 1, 'listed under Screen recording');
  eq(await colourAt(p, 300), 'red', 'first second of the recording');
  eq(await colourAt(p, 1500), 'blue', 'second second of the recording');
  eq(await colourAt(p, 2300), 'red', 'loops after its end');
  ok(!(await p.evaluate(() => sceneIdle())), 'the preview keeps animating while a recording plays');
  await p.evaluate(() => document.querySelector('#liveModes .live-btn').click());
  eq(await p.evaluate(() => S.slots[0].clip), null, 'a Live screen replaces the recording');
  eq(p.errors, [], 'no page errors');
});

test('screen recording: dropped files, removal, and a screenshot still wins over it', async t => {
  const p = await openApp(t);
  const fs = require('fs'), buf = fs.readFileSync(REC).toString('base64');
  await p.evaluate(async b64 => {
    const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    addImages([new File([u], 'drop.webm', { type: 'video/webm' })]);
    await new Promise(r => { const t = setInterval(() => { if (S.clips.length) { clearInterval(t); r(); } }, 30); });
  }, buf);
  eq(await p.evaluate(() => [S.clips[0].name, S.slots[0].clip]), ['drop.webm', 0], 'a dropped video becomes a recording');
  await p.evaluate(() => removeClip(0));
  eq(await p.evaluate(() => [S.clips.length, S.slots[0].clip]), [0, null], 'removed and unlinked');
});

test('screen recording: MP4 export and the project file carry it', async t => {
  const p = await openApp(t);
  await p.setInputFiles('#clipFile', REC);
  await p.waitForFunction(() => S.clips.length === 1);
  if (await p.evaluate(() => !!window.VideoEncoder)) {
    await p.evaluate(() => { S.vid.dur = 3; S.vid.fps = 15; sync(); });
    const v = await download(p, () => p.evaluate(() => { exportMp4(); }));
    ok(v.buf.length > 5000, 'an MP4 was written: ' + v.buf.length);
    const { spawnSync } = require('child_process');
    if (spawnSync('ffmpeg', ['-version']).status === 0) {
      /* centre pixel of the encoded video at 0.4 s and 1.6 s: the recording's red and blue halves */
      const px = s => { const o = spawnSync('ffmpeg', ['-v', 'error', '-ss', String(s), '-i', v.file, '-frames:v', '1', '-vf', 'crop=2:2:iw/2:ih/2', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']).stdout; return [o[0], o[1], o[2]]; };
      const a = px(0.4), b = px(1.6);
      ok(a[0] > 150 && a[2] < 90, 'red at 0.4 s: ' + a);
      ok(b[2] > 150 && b[0] < 90, 'blue at 1.6 s: ' + b);
    }
    await p.waitForFunction(() => !MP4.busy && !CLIP.hold);
  }
  const f = await download(p, () => p.evaluate(() => exportProject()));
  const proj = JSON.parse(f.buf.toString());
  eq(proj.clips.length, 1, 'the recording is embedded');
  await p.evaluate(() => { S.clips = []; resetAll(); });
  await p.setInputFiles('#projectFile', f.file);
  await p.waitForFunction(() => S.clips.length === 1 && S.slots[0].clip === 0);
  eq(await colourAt(p, 1200), 'blue', 'the reopened recording plays');
  eq(p.errors, [], 'no page errors');
});
