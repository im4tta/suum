/* Regenerates docs/khmer-review.md from the dictionary inside index.html.  Usage: node docs/make-khmer-table.js */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = src.indexOf('const KM={');
const end = src.indexOf('\n};', start) + 3;
const KM = new Function('return (' + src.slice(start + 'const KM='.length, end - 1) + ')')();
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const rows = Object.entries(KM).map(([en, km]) => `| ${cell(en)} | ${cell(km)} |  |`);
const md = `# Khmer review sheet

The app's Khmer interface was written by an AI and has **not** been checked by a native speaker.
Please read each row, and in the last column write a better wording (or "ok").
${rows.length} strings. Product names, device names, finish names and text drawn inside scenes stay in English on purpose.

Some labels are built from patterns (for example "Added Heart" or "Look: Studio"); the pattern text is in the table below the main one.

| English | ខ្មែរ | Reviewer's correction |
|---|---|---|
${rows.join('\n')}

Regenerate this file with \`node docs/make-khmer-table.js\` after changing the dictionary (\`const KM\` in index.html).
`;
fs.writeFileSync(path.join(__dirname, 'khmer-review.md'), md);
console.log('wrote docs/khmer-review.md with ' + rows.length + ' strings');
