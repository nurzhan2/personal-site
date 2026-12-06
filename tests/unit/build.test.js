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

function leaves(obj, prefix = '') {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === 'object' ? leaves(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]]));
}

test('kk and ru are translated, not copies of en (brand names allowed)', () => {
  const same = new Set(['lang', 'ui.email']);
  const brand = /^(Who Wants an Offer\?|Software Engineering \(CSCI2208\)|20\d\d( – 20\d\d)?|Python, FastAPI, PostgreSQL, Java|Статистика|Философия)$/;
  const en = Object.fromEntries(leaves(content.en));
  for (const l of ['kk', 'ru']) {
    const copies = leaves(content[l]).filter(([k, v]) => k !== 'lang' && !same.has(k) && v === en[k] && !brand.test(v));
    assert.deepStrictEqual(copies, [], `${l}: untranslated strings`);
  }
});

test('no Latin letters mixed inside Cyrillic words (copy-paste look-alikes)', () => {
  for (const l of ['kk', 'ru']) {
    const bad = JSON.stringify(content[l]).match(/[а-яәғқңөұүһіё][a-z]+[а-яәғқңөұүһіё]|[a-z][а-яәғқңөұүһіё]+[a-z]/gi) || [];
    assert.deepStrictEqual(bad, [], `${l}: mixed-script words`);
  }
});

test('privacy: no grades, GPA, student ID, birth date or phone in the built site', () => {
  const html = fs.readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => fs.readFileSync(path.join(DIST, f), 'utf8')).join('\n');
  // format patterns only: the real values must never be written into this public repo
  assert.ok(!/GPA/i.test(html), 'GPA');
  assert.ok(!/\b\d{2}[A-Z]\d{6}\b/.test(html), 'student ID format');
  assert.ok(!/\b(19|20)\d{2}-\d{2}-\d{2}\b|\b\d{2}\.\d{2}\.(19|20)\d{2}\b/.test(html), 'full date (birth date)');
  assert.ok(!/\+7[\s(-]*7\d{2}|\b8\s?\(?7\d{2}\)?\s?\d{3}/.test(html), 'KZ phone number');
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

const allHtml = () => fs.readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => [f, fs.readFileSync(path.join(DIST, f), 'utf8')]);

test('external links on every page open safely in a new tab', () => {
  let n = 0;
  for (const [f, html] of allHtml()) {
    for (const a of html.match(/<a [^>]*href="https?:[^"]*"[^>]*>/g) || []) {
      n++;
      assert.match(a, /target="_blank"/, f);
      assert.match(a, /rel="noopener noreferrer"/, f);
    }
  }
  assert.ok(n >= 40, `only ${n} external links checked`);
});

test('every page has CSP meta; content pages have canonical, 3 hreflang + x-default, og:locale', () => {
  for (const [f, html] of allHtml()) {
    assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'self';[^"]*object-src 'none'/, f);
    if (f === '404.html') continue;
    assert.match(html, /<link rel="canonical" href="https:\/\/nurzhan-kalmurat\.freedev\.app\//, f);
    for (const l of ['kk', 'ru', 'en', 'x-default']) assert.ok(html.includes(`hreflang="${l}"`), `${f} ${l}`);
    if (f !== 'index.html') assert.match(html, /property="og:locale" content="(kk_KZ|ru_KZ|en_US)"/, f);
  }
});

test('.htaccess: https redirect, custom 404, utf-8, no directory listing', () => {
  const h = fs.readFileSync(path.join(DIST, '.htaccess'), 'utf8');
  for (const rule of ['X-Forwarded-Proto', 'ErrorDocument 404 /404.html', 'AddDefaultCharset UTF-8', 'Options -Indexes', "frame-ancestors 'none'"]) assert.ok(h.includes(rule), rule);
});

test('no visible English UI word "Email" hard-coded outside content', () => {
  const src = fs.readFileSync(path.join(ROOT, 'build.js'), 'utf8');
  assert.ok(!/>Email</.test(src));
});

test('every image has non-empty alt text', () => {
  for (const l of site.langs) {
    const html = fs.readFileSync(path.join(DIST, l.code, 'index.html'), 'utf8');
    for (const img of html.match(/<img [^>]*>/g)) assert.match(img, /alt="[^"]{10,}"/);
  }
});
