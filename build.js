'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

const site = readJson('content/site.json');
const LANGS = site.langs.map((l) => l.code);
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'";
const LOCALE = { kk: 'kk_KZ', ru: 'ru_KZ', en: 'en_US' };

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const file = (page) => `${page}.html`;

// short content hash, so a new deploy never mixes old cached CSS/JS with new HTML
function ver(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  return require('crypto').createHash('sha1').update(buf).digest('hex').slice(0, 8);
}

function head({ lang, title, description, prefix, extra = '' }) {
  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${extra}
  <link rel="icon" href="${prefix}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/styles.css?v=${ver('assets/styles.css')}">
  <script src="${prefix}assets/main.js?v=${ver('assets/main.js')}" defer></script>
</head>`;
}

// <a> to another site: new tab + hidden hint for screen readers
function ext(href, label, c, cls) {
  return `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span class="sr-only"> (${esc(c.ui.newTab)})</span></a>`;
}

const icons = {
  github: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 0a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.7.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 0z"/></svg>',
  linkedin: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1 5.5h3V15H1zM2.5 1a1.7 1.7 0 1 1 0 3.5 1.7 1.7 0 0 1 0-3.5zM6 5.5h2.9v1.3c.4-.8 1.4-1.5 2.9-1.5 3 0 3.6 2 3.6 4.6V15h-3v-4.6c0-1.1 0-2.5-1.5-2.5S9 9 9 10.3V15H6z"/></svg>',
  mail: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1 3h14v10H1zm1.5 1.5v.3L8 8.6l5.5-3.8v-.3zm11 1.9L8 10.2 2.5 6.4v5.1h11z"/></svg>'
};

function header(c, page) {
  const nav = site.pages
    .map((p) => {
      const cur = p === page ? ' aria-current="page"' : '';
      return `<li><a href="${file(p)}"${cur}>${esc(c.nav[p])}</a></li>`;
    })
    .join('');

  const langs = site.langs
    .map((l) => {
      const cur = l.code === c.lang ? ' aria-current="true"' : '';
      return `<li><a href="../${l.code}/${file(page)}" lang="${l.code}" hreflang="${l.code}"${cur} data-lang="${l.code}"><abbr title="${esc(l.label)}">${esc(l.short)}</abbr><span class="sr-only"> ${esc(l.label)}</span></a></li>`;
    })
    .join('');

  return `<header class="top">
  <div class="wrap top__row">
    <a class="logo" href="index.html"><span class="logo__mark" aria-hidden="true">NK</span><span class="logo__name">${esc(c.pages.index.h1)}</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">${esc(c.ui.menu)}</button>
    <nav id="nav" class="nav" aria-label="${esc(c.ui.navLabel)}"><ul>${nav}</ul></nav>
    <nav class="langs-nav" aria-label="${esc(c.ui.langLabel)}"><ul class="langs">${langs}</ul></nav>
  </div>
</header>`;
}

function footer(c) {
  return `<footer class="foot">
  <div class="wrap foot__row">
    <p>© 2026 ${esc(c.pages.index.h1)} · ${esc(c.ui.role)}</p>
    <p>${esc(c.ui.footer)} <a href="contact.html#privacy">${esc(c.ui.privacyLink)}</a> · ${ext(site.repo, c.ui.source, c)}</p>
  </div>
</footer>`;
}

function pageHead(c, page, h1, lead) {
  return `<div class="page-head reveal">
  <p class="eyebrow">${String(site.pages.indexOf(page)).padStart(2, '0')} / ${esc(c.nav[page])}</p>
  <h1>${esc(h1)}</h1>
  ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
</div>`;
}

const render = {
  index(c) {
    const p = c.pages.index;
    const facts = p.facts.map((f) => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('');
    const cards = Object.entries(p.cards)
      .map(([k, text], i) => `<li class="card reveal"><a class="card__link" href="${file(k)}"><span class="card__num">${String(i + 1).padStart(2, '0')}</span><span class="card__title">${esc(c.nav[k])}</span><span class="card__text">${esc(text)}</span></a></li>`)
      .join('');
    return `<section class="hero">
  <div class="hero__text reveal">
    <p class="eyebrow">${esc(p.kicker)}</p>
    <h1>${esc(p.h1)}</h1>
    <p class="hero__role">${esc(c.ui.role)}</p>
    <p class="lead">${esc(p.intro)}</p>
    <p class="actions"><a class="btn" href="projects.html">${esc(p.ctaProjects)}</a> <a class="btn btn--ghost" href="contact.html">${esc(p.ctaContact)}</a></p>
  </div>
  <figure class="hero__photo reveal">
    <picture>
      <source srcset="../assets/img/nurzhan-480.webp 480w, ../assets/img/nurzhan-800.webp 800w" sizes="(max-width: 760px) 70vw, 360px" type="image/webp">
      <img src="../assets/img/nurzhan-480.jpg" width="480" height="480" alt="${esc(p.photoAlt)}" fetchpriority="high">
    </picture>
  </figure>
</section>
<section class="block" aria-labelledby="facts-h">
  <h2 id="facts-h">${esc(p.factsTitle)}</h2>
  <dl class="facts reveal">${facts}</dl>
</section>
<section class="block" aria-labelledby="cards-h">
  <h2 id="cards-h">${esc(p.cardsTitle)}</h2>
  <ul class="cards">${cards}</ul>
</section>`;
  },

  education(c) {
    const p = c.pages.education;
    const subj = p.subjects.map((s) => `<li class="subject reveal"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p></li>`).join('');
    const now = p.now.map((s) => `<li>${esc(s)}</li>`).join('');
    return `${pageHead(c, 'education', p.h1, p.lead)}
<section class="block" aria-labelledby="uni-h">
  <h2 id="uni-h">${esc(p.uniTitle)}</h2>
  <ol class="timeline">
    <li class="reveal"><p class="timeline__when">${esc(p.uni.years)}</p><h3>${esc(p.uni.name)}</h3><p>${esc(p.uni.school)}</p><p>${esc(p.uni.programme)}</p><p>${esc(p.uni.lang)}</p></li>
    <li class="reveal"><p class="timeline__when">${esc(p.school.years)}</p><h3>${esc(p.schoolTitle)}: ${esc(p.school.name)}</h3><p>${esc(p.school.note)}</p></li>
  </ol>
</section>
<section class="block" aria-labelledby="subj-h">
  <h2 id="subj-h">${esc(p.subjectsTitle)}</h2>
  <p class="note">${esc(p.subjectsNote)}</p>
  <ul class="subjects">${subj}</ul>
</section>
<section class="block" aria-labelledby="now-h">
  <h2 id="now-h">${esc(p.nowTitle)}</h2>
  <ul class="tags">${now}</ul>
</section>`;
  },

  projects(c) {
    const p = c.pages.projects;
    const items = site.projects
      .map((pr) => {
        const t = p.items[pr.id];
        const stack = pr.stack.map((s) => `<li>${esc(s)}</li>`).join('');
        return `<li class="project reveal"><h2>${esc(t.title)}</h2><p>${esc(t.text)}</p><ul class="tags tags--small">${stack}</ul><p class="project__link">${ext(pr.repo, p.code, c, 'arrow')}</p></li>`;
      })
      .join('');
    const priv = p.private.map((s) => `<li>${esc(s)}</li>`).join('');
    return `${pageHead(c, 'projects', p.h1, p.lead)}
<ul class="projects">${items}</ul>
<section class="block" aria-labelledby="priv-h">
  <h2 id="priv-h">${esc(p.privateTitle)}</h2>
  <ul class="plain">${priv}</ul>
</section>`;
  },

  life(c) {
    const p = c.pages.life;
    const hob = p.hobbies.map((h) => `<li class="subject reveal"><h3>${esc(h.name)}</h3><p>${esc(h.text)}</p></li>`).join('');
    const ach = p.achievements.map((a) => `<li class="reveal"><p class="timeline__when">${esc(a.year)}</p><p>${esc(a.text)}</p></li>`).join('');
    const extra = p.extra.map((e) => `<li class="subject reveal"><h3>${esc(e.name)}</h3><p>${esc(e.text)}</p></li>`).join('');
    return `${pageHead(c, 'life', p.h1, p.lead)}
<section class="block" aria-labelledby="hob-h"><h2 id="hob-h">${esc(p.hobbiesTitle)}</h2><ul class="subjects">${hob}</ul></section>
<section class="block" aria-labelledby="ach-h"><h2 id="ach-h">${esc(p.achTitle)}</h2><ol class="timeline">${ach}</ol></section>
<section class="block" aria-labelledby="ex-h"><h2 id="ex-h">${esc(p.extraTitle)}</h2><ul class="subjects">${extra}</ul></section>`;
  },

  plans(c) {
    const p = c.pages.plans;
    const steps = p.steps.map((s) => `<li class="reveal"><p class="timeline__when">${esc(s.when)}</p><h2>${esc(s.title)}</h2><p>${esc(s.text)}</p></li>`).join('');
    return `${pageHead(c, 'plans', p.h1, p.lead)}
<ol class="timeline timeline--big">${steps}</ol>`;
  },

  contact(c) {
    const p = c.pages.contact;
    const f = p.form;
    const errs = { name: f.errName, email: f.errEmail, short: f.errShort, long: f.errLong };
    const field = (id, label, input) => `<div class="field">
      <label for="f-${id}">${esc(label)} <span class="req">(${esc(f.required)})</span></label>
      ${input}
      <p class="field__err" id="f-${id}-err" hidden></p>
    </div>`;
    return `${pageHead(c, 'contact', p.h1, p.lead)}
<div class="contact">
  <form class="form reveal" id="contact-form" novalidate data-to="${esc(site.email)}" data-subject="${esc(f.subject)}" data-errors="${esc(JSON.stringify(errs))}" data-max="${site.messageMax}">
    ${field('name', f.name, '<input id="f-name" name="name" type="text" autocomplete="name" maxlength="80" required aria-describedby="f-name-err">')}
    ${field('email', f.email, '<input id="f-email" name="email" type="email" autocomplete="email" maxlength="120" required aria-describedby="f-email-err">')}
    ${field('message', f.message, '<textarea id="f-message" name="message" rows="6" required aria-describedby="f-message-err"></textarea>')}
    <button class="btn" type="submit">${esc(f.send)}</button>
    <p class="form__status" id="form-status" role="status" data-ok="${esc(f.ok)}"></p>
  </form>
  <aside class="contact__side reveal">
    <h2>${esc(p.linksTitle)}</h2>
    <ul class="links">
      <li>${icons.github}${ext(site.github, 'GitHub', c)}</li>
      <li>${icons.linkedin}${ext(site.linkedin, 'LinkedIn', c)}</li>
      <li>${icons.mail}<a href="mailto:${esc(site.email)}">${esc(c.ui.email)}</a></li>
    </ul>
    <h2 id="privacy">${esc(p.privacyTitle)}</h2>
    <p>${esc(p.privacy)}</p>
  </aside>
</div>`;
  }
};

function layout(c, page, body) {
  const p = c.pages[page];
  const url = `${site.url}/${c.lang}/${file(page)}`;
  const alt = [...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${site.url}/${l}/${file(page)}">`), `<link rel="alternate" hreflang="x-default" href="${site.url}/">`].join('\n  ');
  const og = [
    `<meta property="og:title" content="${esc(p.title)}">`,
    `<meta property="og:description" content="${esc(p.description)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${site.url}/assets/img/nurzhan-800.jpg">`,
    `<meta property="og:locale" content="${LOCALE[c.lang]}">`,
    ...LANGS.filter((l) => l !== c.lang).map((l) => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`),
    `<link rel="canonical" href="${url}">`,
    alt
  ];
  if (page === 'contact') og.push(`<script src="../assets/form.js?v=${ver('assets/form.js')}" defer></script>`);
  return `<!DOCTYPE html>
<html lang="${c.lang}">
${head({ lang: c.lang, title: p.title, description: p.description, prefix: '../', extra: og.join('\n  ') })}
<body data-page="${page}">
<a class="skip" href="#main">${esc(c.ui.skip)}</a>
${header(c, page)}
<main id="main" class="wrap" tabindex="-1">
${body}
</main>
${footer(c)}
</body>
</html>
`;
}

function rootPage(all) {
  const cards = site.langs
    .map((l) => {
      const c = all[l.code];
      return `<li><a class="pick" href="${l.code}/index.html" lang="${l.code}" hreflang="${l.code}" data-lang="${l.code}"><span class="pick__short">${esc(l.short)}</span><span class="pick__label">${esc(l.label)}</span><span class="pick__hint">${esc(c.ui.role)}</span></a></li>`;
    })
    .join('');
  return `<!DOCTYPE html>
<html lang="kk">
${head({ lang: 'kk', title: site.root.title, description: site.root.description, prefix: '', extra: [`<link rel="canonical" href="${site.url}/">`, ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${site.url}/${l}/index.html">`), `<link rel="alternate" hreflang="x-default" href="${site.url}/">`].join('\n  ') })}
<body class="root">
<main id="main" class="wrap root__main">
  <p class="logo"><span class="logo__mark" aria-hidden="true">NK</span></p>
  <h1>${LANGS.map((l) => `<span lang="${l}">${esc(all[l].pages.index.h1)}</span>`).join(' <span class="root__sep" aria-hidden="true">·</span> ')}</h1>
  <p class="lead">${LANGS.map((l) => `<span lang="${l}">${esc(site.root.choose[l])}</span>`).join(' / ')}</p>
  <ul class="picks">${cards}</ul>
</main>
</body>
</html>
`;
}

function notFound(all) {
  const blocks = site.langs
    .map((l) => {
      const c = all[l.code];
      return `<section lang="${l.code}" class="nf"><h2>${esc(c.notFound.title)}</h2><p>${esc(c.notFound.text)} <a href="/${l.code}/index.html">${esc(c.nav.index)}</a></p></section>`;
    })
    .join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="robots" content="noindex">
  <title>404 · ${LANGS.map((l) => esc(all[l].notFound.title)).join(' · ')}</title>
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/styles.css?v=${ver('assets/styles.css')}">
</head>
<body class="root">
<main id="main" class="wrap root__main">
  <h1 class="nf__code">404</h1>
  ${blocks}
</main>
</body>
</html>
`;
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const src = path.join(from, name);
    const dst = path.join(to, name);
    if (fs.statSync(src).isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function build() {
  fs.rmSync(DIST, { recursive: true, force: true });
  const all = Object.fromEntries(LANGS.map((l) => [l, readJson(`content/${l}.json`)]));

  let count = 0;
  for (const lang of LANGS) {
    const c = all[lang];
    fs.mkdirSync(path.join(DIST, lang), { recursive: true });
    for (const page of site.pages) {
      fs.writeFileSync(path.join(DIST, lang, file(page)), layout(c, page, render[page](c)));
      count++;
    }
  }
  fs.writeFileSync(path.join(DIST, 'index.html'), rootPage(all));
  fs.writeFileSync(path.join(DIST, '404.html'), notFound(all));
  copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));
  fs.copyFileSync(path.join(ROOT, 'public', '.htaccess'), path.join(DIST, '.htaccess'));
  fs.copyFileSync(path.join(ROOT, 'public', 'robots.txt'), path.join(DIST, 'robots.txt'));

  console.log(`built ${count} pages + index + 404 -> dist/`);
}

if (require.main === module) build();

module.exports = { esc, build, render, layout, site };
