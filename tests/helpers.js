/* Tiny test harness: a static server, a browser with the CDN files served locally, and assertions. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const NM = path.join(ROOT, 'node_modules');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css; charset=utf-8', '.webm': 'video/webm' };

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const ok = (cond, msg) => { if (!cond) throw new Error(msg || 'assertion failed'); };
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || 'not equal') + ': got ' + JSON.stringify(a) + ', expected ' + JSON.stringify(b)); };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || f.startsWith(NM) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => srv.close() }));
  });
}

/* the app loads these from jsDelivr; tests serve the same pinned files from node_modules */
const CDN = [
  [/^https:\/\/cdn\.jsdelivr\.net\/npm\/jiggicons@0\.1\.1\/(.+)$/, 'jiggicons'],
  [/^https:\/\/cdn\.jsdelivr\.net\/npm\/gifenc@1\.0\.3\/(.+)$/, 'gifenc'],
  [/^https:\/\/cdn\.jsdelivr\.net\/npm\/lottie-web@5\.13\.0\/(.+)$/, 'lottie-web'],
  [/^https:\/\/cdn\.jsdelivr\.net\/npm\/mp4-muxer@5\.1\.3\/(.+)$/, 'mp4-muxer'],
];
async function routeExternal(ctx) {
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => {
    const u = route.request().url();
    for (const [re, pkg] of CDN) {
      const m = u.match(re);
      if (m) {
        const f = path.join(NM, pkg, m[1]);
        if (fs.existsSync(f)) return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'content-type': 'text/javascript' }, body: fs.readFileSync(f) });
      }
    }
    if (/fonts\.googleapis\.com/.test(u)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    return route.abort();
  });
}

/* open the app in a fresh browser context; any uncaught page error fails the test */
async function openApp(t, o = {}) {
  const ctx = await t.browser.newContext({ viewport: { width: o.w || 1400, height: o.h || 860 }, hasTouch: !!o.touch, deviceScaleFactor: o.dpr || 1,
    colorScheme: o.scheme || 'dark', acceptDownloads: true });
  await routeExternal(ctx);
  if (o.lang) await ctx.addInitScript(l => localStorage.setItem('fk-lang', l), o.lang);
  if (o.tour !== true) await ctx.addInitScript(() => { try { localStorage.setItem('fk-tour', '1'); } catch (_) {} });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  t.pages.push(page);
  await page.goto(t.url + (o.path || 'index.html'));
  await page.waitForFunction(() => typeof S === 'object' && document.getElementById('c'));
  await page.waitForTimeout(o.settle == null ? 500 : o.settle);
  if (o.freeze !== false) await page.evaluate(() => { S.liveOn = false; render(); });
  return page;
}

/* names stored in a ZIP file (reads the local file headers) */
function zipNames(buf) {
  const names = [];
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 3 && buf[i + 3] === 4) {
      const len = buf.readUInt16LE(i + 26), extra = buf.readUInt16LE(i + 28);
      names.push(buf.slice(i + 30, i + 30 + len).toString('utf8'));
      i += 30 + len + extra;
    }
  }
  return names;
}
/* files in a stored (uncompressed) ZIP: [{name,data}] */
function zipEntries(buf) {
  const out = [];
  for (let i = 0; i < buf.length - 30; i++) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 3 && buf[i + 3] === 4) {
      const method = buf.readUInt16LE(i + 8), size = buf.readUInt32LE(i + 18), len = buf.readUInt16LE(i + 26), extra = buf.readUInt16LE(i + 28);
      if (method !== 0) throw new Error('zip entry is compressed');
      const start = i + 30 + len + extra;
      out.push({ name: buf.slice(i + 30, i + 30 + len).toString('utf8'), data: buf.slice(start, start + size) });
      i = start + size - 1;
    }
  }
  return out;
}
const pngSize = b => ({ w: b.readUInt32BE(16), h: b.readUInt32BE(20) });
/* number of frames in a GIF (counts graphic control extensions) and its size */
function gifInfo(buf) {
  let frames = 0;
  for (let i = 13; i < buf.length - 1; i++) if (buf[i] === 0x21 && buf[i + 1] === 0xf9) frames++;
  return { header: buf.slice(0, 6).toString('ascii'), width: buf.readUInt16LE(6), height: buf.readUInt16LE(8), frames };
}
async function download(page, action) {
  const dl = page.waitForEvent('download', { timeout: 120000 });
  await action();
  const d = await dl;
  const f = path.join(ROOT, 'tests', 'out', d.suggestedFilename());
  fs.mkdirSync(path.dirname(f), { recursive: true });
  await d.saveAs(f);
  return { name: d.suggestedFilename(), file: f, buf: fs.readFileSync(f) };
}
const tapTool = (page, g) => page.evaluate(g => document.querySelector('.mtabs button[data-g="' + g + '"]').click(), g);
/* a small valid PNG screenshot with a coloured header band, added through the app's own upload path */
/* a test screenshot: tall (300×650) unless a size is given, e.g. [900, 420] for a landscape one; the coloured band is along its top */
async function addShot(page, name = 'shot.png', color = '#d9423a', size = [300, 650]) {
  await page.evaluate(async ([name, color, W, H]) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#f4efe6'; x.fillRect(0, 0, W, H); x.fillStyle = color; x.fillRect(0, 0, W, Math.round(H * .14));
    x.fillStyle = '#222'; x.font = 'bold 32px sans-serif'; x.fillText(name, 20, H * .25); x.fillRect(20, H * .31, W - 40, H * .31);
    const bl = await new Promise(r => c.toBlob(r, 'image/png')); const n = S.images.length;
    addImages([new File([bl], name, { type: 'image/png' })]);
    await new Promise(r => { const t = setInterval(() => { if (S.images.length > n) { clearInterval(t); r(); } }, 30); });
  }, [name, color, size[0], size[1]]);
}

module.exports = { tests, test, ok, eq, serve, openApp, zipNames, zipEntries, pngSize, gifInfo, download, tapTool, addShot, ROOT };
