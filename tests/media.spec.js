const { test, ok, eq, openApp, download, addShot, gifInfo } = require('./helpers');
const { spawnSync } = require('child_process');
const hasFfprobe = spawnSync('ffprobe', ['-version']).status === 0;
const probe = file => JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).stdout.toString());

test('GIF: a real, looping, animated GIF with the right size', async t => {
  const p = await openApp(t);
  await p.evaluate(() => { S.vid.dur = 2; S.fx = { type: 1, amount: 60 }; addLottie(lottieSample(), 'sample'); sync(); });
  const g = await download(p, () => p.evaluate(() => { exportGif(); }));
  eq(g.name, 'suum-animation.gif', 'file name');
  const info = gifInfo(g.buf);
  eq(info.header, 'GIF89a', 'GIF header');
  eq([info.width, info.height], [480, 270], 'size');
  ok(info.frames >= 25, 'frames: ' + info.frames);
  ok(g.buf.includes(Buffer.from('NETSCAPE2.0')), 'loops forever');
  await p.waitForFunction(() => !GIF.busy);
  eq(await p.evaluate(() => S.vid.active), 0, 'preview state restored');
});

test('Lottie: the sample animates and clears when a Live screen is chosen', async t => {
  const p = await openApp(t);
  await p.click('.rtabs button[data-ltab="screens"]');
  await p.click('#lottieSample');
  await p.waitForFunction(() => !!window.lottie);
  const frames = await p.evaluate(() => { const pick = ms => { render(); const c = lotFrame(0, 256, 456, ms); return c.getContext('2d').getImageData(0, 0, 256, 456).data.join(',').length + ':' + c.toDataURL().length; }; return [pick(0), pick(700), pick(1500)]; });
  ok(frames[0] !== frames[1] && frames[1] !== frames[2], 'frames change over time');
  await p.evaluate(() => document.querySelector('#liveModes .live-btn').click());
  eq(await p.evaluate(() => S.slots[0].lot), null, 'a Live screen replaces the Lottie');
});

test('MP4: H.264 video with mixed sticker audio, valid container', async t => {
  const p = await openApp(t);
  if (!(await p.evaluate(() => !!window.VideoEncoder))) return;   // browsers without WebCodecs skip
  await p.evaluate(() => {
    S.vid.dur = 2; S.vid.fps = 15; S.fx = { type: 1, amount: 40 };
    S.stickers = [{ u: 1, id: 'bell', v: 'solid', c: '#ffc83d', x: .5, y: .3, s: 16, r: 0 }, { u: 2, id: 'heart', v: 'solid', c: '#ff4d6d', x: .3, y: .6, s: 14, r: 0 }];
    stkFix(); sync();
  });
  const v = await download(p, () => p.evaluate(() => { exportMp4(); }));
  eq(v.name, 'suum-video.mp4', 'file name');
  eq(v.buf.slice(4, 8).toString(), 'ftyp', 'MP4 container');
  ok(v.buf.includes(Buffer.from('moov')), 'has an index');
  if (hasFfprobe) {
    const info = probe(v.file), vs = info.streams.find(s => s.codec_type === 'video'), as = info.streams.find(s => s.codec_type === 'audio');
    eq([vs.width, vs.height], [1920, 1080], 'video size');
    ok(/h264|vp9/.test(vs.codec_name), 'video codec: ' + vs.codec_name);
    ok(Math.abs(parseFloat(info.format.duration) - 2) < 0.4, 'duration: ' + info.format.duration);
    ok(as && /aac|opus/.test(as.codec_name), 'sticker audio is in the file: ' + (as && as.codec_name));
  }
});
