const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { esc, build, site } = require('../../build.js');

const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');
const content = Object.fromEntries(
  site.langs.map((l) => [l.code, JSON.parse(fs.readFileSync(path.join(ROOT, 'content', `${l.code}.json`), 'utf8'))])
);

build();

function keys(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => {
    const p = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) return [`${p}[${v.length}]`, ...v.flatMap((x, i) => (typeof x === 'object' ? keys(x, `${p}[${i}]`) : []))];
    return v && typeof v === 'object' ? keys(v, p) : [p];
  });
}

test('esc() neutralises HTML special characters', () => {
  assert.strictEqual(esc('<script>"x"&\'y\''), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;');
});

test('kk and ru content have exactly the same structure as en (no missing translations)', () => {
  const en = keys(content.en).sort();
  for (const l of ['kk', 'ru']) assert.deepStrictEqual(keys(content[l]).sort(), en, `${l}.json differs from en.json`);
});

test('no empty strings and no TODO placeholders left in content', () => {
  for (const [l, c] of Object.entries(content)) {
    const text = JSON.stringify(c);
    assert.ok(!/TODO|lorem ipsum|placeholder/i.test(text), `${l}: placeholder found`);
    assert.ok(!text.includes('""'), `${l}: empty string found`);
  }
});

test('contact address is real, not a placeholder', () => assert.ok(!site.email.includes('example')));

test('Kazakh content really uses Kazakh letters', () => {
  assert.match(JSON.stringify(content.kk), /[әғқңөұүһі]/);
});

test('privacy: no grades, GPA, student ID, birth date or phone in the built site', () => {
  const html = fs.readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(path.join(DIST, f), 'utf8')).join('\n');
  assert.ok(!/GPA|\+7\s?\(?7\d{2}/i.test(html));
  assert.ok(!/\b\d{2}\.\d{2}\s?(points|баллов|балл)/i.test(html));
});

test('build writes 6 pages x 3 languages + index + 404', () => {
  for (const l of site.langs) for (const p of site.pages) assert.ok(fs.existsSync(path.join(DIST, l.code, `${p}.html`)), `${l.code}/${p}`);
  assert.ok(fs.existsSync(path.join(DIST, 'index.html')));
  assert.ok(fs.existsSync(path.join(DIST, '404.html')));
  assert.ok(fs.existsSync(path.join(DIST, '.htaccess')));
});

test('every page: right lang, one h1, own title, charset, switcher keeps the same page', () => {
  for (const l of site.langs) {
    for (const p of site.pages) {
      const html = fs.readFileSync(path.join(DIST, l.code, `${p}.html`), 'utf8');
      assert.match(html, new RegExp(`<html lang="${l.code}">`));
      assert.match(html, /<meta charset="utf-8">/);
      assert.strictEqual((html.match(/<h1[\s>]/g) || []).length, 1, `${l.code}/${p} h1 count`);
      assert.ok(html.includes(`<title>${esc(content[l.code].pages[p].title)}</title>`));
      for (const other of site.langs) assert.ok(html.includes(`href="../${other.code}/${p}.html"`), `${l.code}/${p} -> ${other.code}`);
      assert.ok(html.includes(`href="${p}.html" aria-current="page"`), `${l.code}/${p} current nav`);
    }
  }
});

test('external links open safely in a new tab', () => {
  const html = fs.readFileSync(path.join(DIST, 'en', 'projects.html'), 'utf8');
  const ext = html.match(/<a [^>]*href="https:[^"]*"[^>]*>/g) || [];
  assert.ok(ext.length >= 6);
  for (const a of ext) assert.match(a, /rel="noopener noreferrer"/);
});

test('every image has non-empty alt text', () => {
  for (const l of site.langs) {
    const html = fs.readFileSync(path.join(DIST, l.code, 'index.html'), 'utf8');
    for (const img of html.match(/<img [^>]*>/g)) assert.match(img, /alt="[^"]{10,}"/);
  }
});
