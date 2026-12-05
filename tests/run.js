/* Runs every tests/*.spec.js in a real Chromium against the local app. Usage: npm test  (or: node tests/run.js [filter]) */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const H = require('./helpers');

const filter = process.argv[2] || '';
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.spec.js')).sort()) require(path.join(__dirname, f));

(async () => {
  const server = await H.serve();
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream', '--auto-accept-this-tab-capture'] });
  process.on('unhandledRejection', e => console.log('  (unhandled) ' + String(e && e.message || e).split('\n')[0]));
  let pass = 0, fail = 0;
  for (const t of H.tests.filter(t => t.name.includes(filter))) {
    const ctx = { url: server.url, browser, pages: [] };
    const t0 = Date.now();
    try {
      await t.fn(ctx);
      for (const p of ctx.pages) if (p.errors.length) throw new Error('page error: ' + p.errors[0]);
      pass++; console.log('  ok    ' + t.name + '  (' + ((Date.now() - t0) / 1000).toFixed(1) + 's)');
    } catch (e) {
      fail++; console.log('  FAIL  ' + t.name + '\n        ' + String(e.message).split('\n')[0]);
    }
    for (const p of ctx.pages) await p.context().close().catch(() => {});
  }
  await browser.close(); server.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
