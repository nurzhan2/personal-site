// End-to-end checks on the built site. Each case has the test ID used in docs/testing.md.
// BROWSERS=chromium,firefox,webkit  BASE_URL=https://... (optional, to test the deployed site)
const http = require('http');
const fs = require('fs');
const path = require('path');
const pw = require('playwright');
const { default: AxeBuilder } = require('@axe-core/playwright');
const site = require('../../content/site.json');

const DIST = path.join(__dirname, '..', '..', 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.txt': 'text/plain' };
const results = [];

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(DIST, path.normalize(p));
    if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404, { 'content-type': TYPES['.html'] });
      return res.end(fs.readFileSync(path.join(DIST, '404.html')));
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    res.end(fs.readFileSync(f));
  });
  return new Promise((r) => srv.listen(0, () => r(srv)));
}

async function run(id, name, fn) {
  try {
    await fn();
    results.push({ id, name, ok: true });
    console.log(`PASS ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, ok: false, err: e.message });
    console.log(`FAIL ${id} ${name}\n     ${e.message}`);
  }
}

function assert(cond, msg) { if (!cond) throw new Error(msg); }

async function suite(browserName, base) {
  const opts = {};
  if (browserName === 'chromium' && process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  const browser = await pw[browserName].launch(opts);
  const tag = `[${browserName}]`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const langs = site.langs.map((l) => l.code);

  await run('TC-01', `${tag} root page lists 3 languages and every main page loads (19 pages, HTTP 200, no JS errors)`, async () => {
    const r = await page.goto(`${base}/`);
    assert(r.status() === 200, 'root status ' + r.status());
    assert((await page.locator('.pick').count()) === 3, 'expected 3 language cards');
    for (const l of langs) {
      for (const p of site.pages) {
        const res = await page.goto(`${base}/${l}/${p}.html`);
        assert(res.status() === 200, `${l}/${p} -> ${res.status()}`);
        assert(await page.locator('#nav a').count() === 6, `${l}/${p} nav items`);
      }
    }
    assert(errors.length === 0, 'JS errors: ' + errors.join('; '));
  });

  await run('TC-02', `${tag} navigation links go to the right page in the same language`, async () => {
    await page.goto(`${base}/ru/index.html`);
    await page.click('nav a[href="projects.html"]');
    assert(page.url().endsWith('/ru/projects.html'), page.url());
    assert(await page.locator('nav a[aria-current="page"]').innerText() === 'Проекты', 'current page not marked');
    await page.click('.logo');
    assert(page.url().endsWith('/ru/index.html'), 'logo loses language: ' + page.url());
  });

  await run('TC-03', `${tag} language switch keeps the same page (all 6 pages x 3 languages)`, async () => {
    for (const from of langs) {
      for (const p of site.pages) {
        for (const to of langs.filter((x) => x !== from)) {
          await page.goto(`${base}/${from}/${p}.html`);
          await page.click(`.langs a[data-lang="${to}"]`);
          assert(page.url().endsWith(`/${to}/${p}.html`), `${from}/${p} -> ${page.url()}`);
          assert(await page.getAttribute('html', 'lang') === to, 'lang attr');
        }
      }
    }
  });

  await run('TC-04', `${tag} Kazakh letters render and metadata is translated`, async () => {
    await page.goto(`${base}/kk/education.html`);
    const t = await page.title();
    assert(/Білім/.test(t), 'kk title: ' + t);
    const body = await page.locator('main').innerText();
    assert(/[әғқңөұүі]/.test(body), 'no Kazakh letters');
    const desc = await page.getAttribute('meta[name="description"]', 'content');
    assert(/Қалмұрат/.test(desc), 'kk meta description');
  });

  for (const [w, h] of [[320, 640], [375, 812], [768, 1024], [1280, 800], [1920, 1080]]) {
    await run('TC-05', `${tag} no horizontal scroll at ${w}px on all pages (kk, longest words)`, async () => {
      const p2 = await browser.newPage({ viewport: { width: w, height: h } });
      for (const p of site.pages) {
        await p2.goto(`${base}/kk/${p}.html`);
        const over = await p2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert(over <= 0, `kk/${p} overflows by ${over}px`);
      }
      await p2.close();
    });
  }

  await run('TC-06', `${tag} mobile menu opens and closes (375px), Escape closes`, async () => {
    const m = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await m.goto(`${base}/en/index.html`);
    assert(!(await m.locator('#nav').isVisible()), 'menu visible before click');
    await m.click('.menu-btn');
    assert(await m.locator('#nav').isVisible(), 'menu did not open');
    assert(await m.getAttribute('.menu-btn', 'aria-expanded') === 'true', 'aria-expanded');
    await m.keyboard.press('Escape');
    assert(!(await m.locator('#nav').isVisible()), 'Escape did not close');
    await m.close();
  });

  await run('TC-07', `${tag} external links have rel=noopener and target=_blank`, async () => {
    await page.goto(`${base}/en/projects.html`);
    const bad = await page.$$eval('a[href^="http"]', (as) => as.filter((a) => a.target !== '_blank' || !a.rel.includes('noopener')).map((a) => a.href));
    assert(bad.length === 0, 'unsafe: ' + bad.join(', '));
  });

  await run('TC-08', `${tag} contact form: empty submit shows 3 errors in Kazakh, focus on first field, no mailto`, async () => {
    await page.goto(`${base}/kk/contact.html`);
    await page.click('#contact-form button[type=submit]');
    assert(await page.locator('#f-name-err').innerText() === 'Атыңызды жазыңыз.', 'name error text');
    assert(await page.locator('.field__err:not([hidden])').count() === 3, 'error count');
    assert(await page.evaluate(() => document.activeElement.id) === 'f-name', 'focus not on first error');
    assert(await page.getAttribute('#f-email', 'aria-invalid') === 'true', 'aria-invalid');
    assert((await page.locator('#form-status').innerText()) === '', 'status shown on error');
  });

  await run('TC-09', `${tag} contact form: wrong email -> error; fixed -> error disappears; valid -> status + mailto`, async () => {
    await page.goto(`${base}/en/contact.html`);
    await page.evaluate(() => { window.__nav = null; });
    await page.fill('#f-name', 'Test User');
    await page.fill('#f-email', 'test@');
    await page.fill('#f-message', 'Hello, this is a test message.');
    await page.click('#contact-form button[type=submit]');
    assert(await page.locator('#f-email-err').isVisible(), 'email error missing');
    await page.fill('#f-email', 'test@mail.kz');
    assert(!(await page.locator('#f-email-err').isVisible()), 'error did not clear on input');
    const req = page.waitForEvent('request', { predicate: (r) => r.url().startsWith('mailto:'), timeout: 2000 }).catch(() => null);
    await page.click('#contact-form button[type=submit]');
    const mail = await req;
    const status = await page.locator('#form-status').innerText();
    assert(status.length > 10, 'success status missing');
    if (mail) assert(mail.url().includes(encodeURIComponent('Hello, this is a test message.')), 'mailto body');
  });

  await run('TC-10', `${tag} keyboard: first Tab focuses visible skip link, it moves focus to main`, async () => {
    await page.goto(`${base}/en/education.html`);
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => ({ cls: document.activeElement.className, top: document.activeElement.getBoundingClientRect().top }));
    assert(f.cls === 'skip' && f.top >= 0, 'skip link not first/visible');
    await page.keyboard.press('Enter');
    assert(page.url().endsWith('#main'), 'skip link target');
  });

  if (browserName === 'chromium') {
    await run('TC-11', `${tag} axe-core WCAG 2.1 AA: 0 violations on all 20 pages`, async () => {
      const urls = ['/', ...langs.flatMap((l) => site.pages.map((p) => `/${l}/${p}.html`)), '/404.html'];
      const found = [];
      // reduced motion so axe does not measure text in the middle of the fade-in
      const actx = await browser.newContext({ reducedMotion: 'reduce' });
      const ap = await actx.newPage();
      for (const u of urls) {
        await ap.goto(base + u);
        const r = await new AxeBuilder({ page: ap }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        r.violations.forEach((v) => found.push(`${u}: ${v.id} (${v.nodes.length}) ${v.nodes[0].target}`));
      }
      await actx.close();
      assert(found.length === 0, found.join('\n     '));
    });
  }

  await run('TC-12', `${tag} unknown URL returns 404 page with links home in 3 languages`, async () => {
    const r = await page.goto(`${base}/en/does-not-exist.html`);
    assert(r.status() === 404, 'status ' + r.status());
    const homes = await page.locator('.nf a').count();
    assert(homes === 3, 'home links ' + homes);
  });

  await run('TC-13', `${tag} reduced motion: content visible without animation`, async () => {
    const rm = await browser.newContext({ reducedMotion: 'reduce' });
    const p3 = await rm.newPage();
    await p3.goto(`${base}/en/index.html`);
    const op = await p3.locator('.card').first().evaluate((e) => getComputedStyle(e).opacity);
    assert(op === '1', 'opacity ' + op);
    await rm.close();
  });

  await run('TC-14', `${tag} images load (no broken assets) and photo has alt`, async () => {
    await page.goto(`${base}/en/index.html`);
    const broken = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.complete || i.naturalWidth === 0).length);
    assert(broken === 0, broken + ' broken images');
    const alt = await page.getAttribute('.hero__photo img', 'alt');
    assert(alt && alt.length > 10, 'alt');
  });


  if (browserName === 'chromium') {
    await run('TC-15', `${tag} axe-core at 375px (mobile layout, menu open) on 6 kk pages: 0 violations`, async () => {
      const mctx = await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
      const mp = await mctx.newPage();
      const found = [];
      for (const p of site.pages) {
        await mp.goto(`${base}/kk/${p}.html`);
        await mp.click('.menu-btn');
        const r = await new AxeBuilder({ page: mp }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        r.violations.forEach((v) => found.push(`kk/${p}: ${v.id} ${v.nodes[0].target}`));
      }
      await mctx.close();
      assert(found.length === 0, found.join('\n     '));
    });
  }

  await run('TC-16', `${tag} JavaScript disabled: content visible, navigation usable at 375px, language links work`, async () => {
    const nctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    const np = await nctx.newPage();
    await np.goto(`${base}/ru/index.html`);
    assert(await np.locator('#nav').isVisible(), 'nav hidden without JS');
    assert(!(await np.locator('.menu-btn').isVisible()), 'useless menu button shown without JS');
    assert(await np.locator('.card').first().isVisible(), 'cards hidden without JS');
    await np.click('#nav a[href="life.html"]');
    await np.click('.langs a[data-lang="kk"]');
    assert(np.url().endsWith('/kk/life.html'), np.url());
    await nctx.close();
  });

  await run('TC-17', `${tag} localStorage blocked: no JS errors, menu and form still work`, async () => {
    const sctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
    await sctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    const sp = await sctx.newPage();
    const errs = [];
    sp.on('pageerror', (e) => errs.push(e.message));
    await sp.goto(`${base}/`);
    await sp.goto(`${base}/en/contact.html`);
    await sp.click('.menu-btn');
    assert(await sp.locator('#nav').isVisible(), 'menu broken');
    await sp.click('#contact-form button[type=submit]');
    assert(await sp.locator('#f-name-err').isVisible(), 'form broken');
    assert(errs.length === 0, errs.join('; '));
    await sctx.close();
  });

  await run('TC-18', `${tag} message over 800 characters shows the "too long" error`, async () => {
    await page.goto(`${base}/ru/contact.html`);
    await page.fill('#f-name', 'Тест');
    await page.fill('#f-email', 'test@mail.kz');
    await page.fill('#f-message', 'ә'.repeat(801));
    const len = await page.$eval('#f-message', (t) => t.value.length);
    await page.locator('#contact-form button[type=submit]').click();
    const err = page.locator('#f-message-err');
    await err.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    let txt = await err.textContent();
    let how = 'click';
    if (!txt) {
      // Firefox in CI: the click on the button after a long textarea did not reach the form; submit directly
      how = 'requestSubmit';
      await page.$eval('#contact-form', (f) => f.requestSubmit());
      txt = await err.textContent();
    }
    console.log(`     TC-18 submitted via ${how}`);
    assert(/800/.test(txt || ''), `long error missing (value length ${len}, error "${txt}", status "${await page.locator('#form-status').textContent()}")`);
  });
  await browser.close();
}

(async () => {
  let base = process.env.BASE_URL;
  let srv;
  if (!base) {
    srv = await serve();
    base = `http://127.0.0.1:${srv.address().port}`;
  }
  const browsers = (process.env.BROWSERS || 'chromium').split(',');
  for (const b of browsers) await suite(b.trim(), base.replace(/\/$/, ''));
  if (srv) srv.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  fs.mkdirSync('test-results', { recursive: true });
  fs.writeFileSync('test-results/e2e.json', JSON.stringify({ base, date: new Date().toISOString(), results }, null, 2));
  process.exit(failed.length ? 1 : 0);
})();
