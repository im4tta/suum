const fs = require('fs');
const path = require('path');
const { test, eq, ok, ROOT } = require('./helpers');

/* index.html loads plain scripts in a fixed order; the service worker must cache exactly those files for offline use */
test('files: every script and stylesheet in index.html exists and is in the offline cache, in the same order', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pageCode = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"|<script src="([^"]+)"/g)].map(m => m[1] || m[2]);
  const cached = JSON.parse(sw.match(/const CODE = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  eq(cached, pageCode, 'sw.js CODE matches index.html');
  pageCode.forEach(f => ok(fs.existsSync(path.join(ROOT, f)), 'missing file: ' + f));
  const onDisk = fs.readdirSync(path.join(ROOT, 'js')).map(f => 'js/' + f).sort();
  eq(onDisk, pageCode.filter(f => f.startsWith('js/')).sort(), 'no stray or forgotten script in js/');
  ok(!/<script>\s*\n/.test(html.split('</head>')[1]), 'no inline app code left in the page body');
});
