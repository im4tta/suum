const { test, ok, eq, openApp } = require('./helpers');

test('Khmer: switching on translates the interface and switching back restores English exactly', async t => {
  const p = await openApp(t);
  const snap = () => p.evaluate(() => JSON.stringify({
    t: document.body.innerText.replace(/\n(?=[^\n]*(?:Switched to English|ប្តូរទៅភាសាខ្មែរ))/g, '\n'),
    a: [...document.querySelectorAll('[title],[placeholder],[aria-label]')].map(e => [e.title, e.placeholder, e.getAttribute('aria-label')]),
  }));
  const strip = s => JSON.parse(s).t.split('\n').filter(l => !/Switched to English|ប្តូរទៅភាសាខ្មែរ/.test(l)).join('\n');
  const en0 = await snap();
  await p.click('#lang'); await p.waitForTimeout(300);
  eq(await p.evaluate(() => document.documentElement.lang), 'km', 'html lang');
  const km = await p.evaluate(() => document.body.innerText);
  ok(/ឧបករណ៍/.test(km) && /នាំចេញ/.test(km), 'Khmer labels are shown');
  await p.evaluate(() => { document.querySelector('.rtabs button[data-rtab="style"]').click(); const i = document.getElementById('finColor'); i.value = '#2f7d5b'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(200);
  ok(/ពណ៌ផ្ទាល់ខ្លួន/.test(await p.textContent('#finishName')), 'dynamic text is translated too');
  await p.evaluate(() => { S.slots[0].custom = null; sync(); });
  await p.click('#lang'); await p.waitForTimeout(300);
  eq(strip(await snap()), strip(en0), 'English text is restored exactly');
});

test('Khmer: the guide and the new tool labels have translations', async t => {
  const p = await openApp(t, { lang: 'km' });
  const missing = await p.evaluate(() => ['Export MP4 (frame by frame)', 'Export animated GIF', 'Save project file', 'Slides from my screenshots', 'Show the guide again', 'Emoji stickers', 'Particles', 'Store set', 'Reset scene', 'Welcome to ស៊ុម Suum'].filter(k => !KM[k]));
  eq(missing, [], 'untranslated labels');
});
