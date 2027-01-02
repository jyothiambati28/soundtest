// Makes the GitHub Pages preview from dist: no mock pages, links under /soundtest/, hidden from Google.
// Run after a build: node scripts/make-preview.mjs <empty output folder>
import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2], base = '/soundtest', home = 'https://jyothiambati28.github.io/soundtest';
if (!out || fs.existsSync(out)) throw new Error('Give a folder that does not exist yet');
const pages = ['', 'speaker-test', 'headphone-test', 'mic-test', 'bass-test', 'about', 'privacy', 'terms'];
const names = pages.filter(Boolean).join('|'), done = new Set();
const put = (rel, data) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const fix = (s) => s.replace(new RegExp(`(["'\`(=])/(${names})(?=["'\`#/?)])`, 'g'), `$1${base}/$2`).replace(/(["'`(=])\/(_astro\/|favicon\.svg)/g, `$1${base}/$2`).replace(/(['"`])\/#fr-/g, `$1${base}/#fr-`).replace(/href="\/(#[^"]*)?"/g, (_, h = '') => `href="${base}/${h}"`).replace(/https:\/\/(soundtests\.io|example\.com)/g, home);
// Copy a built file and everything it points to.
function asset(rel) {
  if (done.has(rel)) return; done.add(rel); const f = path.join('dist', rel);
  if (!/\.(js|css|svg)$/.test(rel)) return put(rel, fs.readFileSync(f));
  const s = fs.readFileSync(f, 'utf8'); follow(s, path.posix.dirname(rel)); put(rel, fix(s));
}
function follow(s, dir) { for (const m of s.matchAll(/\/_astro\/[\w.@-]+/g)) asset(m[0].slice(1)); for (const m of s.matchAll(/["'(]\.\/([\w.@-]+\.\w+)/g)) if (fs.existsSync(path.join('dist', dir, m[1]))) asset(path.posix.join(dir, m[1])); }
for (const p of pages) { const s = fs.readFileSync(path.join('dist', p, 'index.html'), 'utf8'); follow(s, p || '.'); put(path.posix.join(p, 'index.html'), fix(s).replace('<head>', '<head><meta name="robots" content="noindex">')); }
{ const s = fs.readFileSync('dist/404.html', 'utf8'); follow(s, '.'); put('404.html', fix(s)); }
asset('favicon.svg'); put('.nojekyll', '');
console.log(pages.length + ' pages, ' + done.size + ' other files');
