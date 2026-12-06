/*
 * Static site builder: reads content/<lang>.json + template/page.html and
 * writes translated pages into dist/<lang>/. No dependencies.
 * Usage: node build.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CONTENT_DIR = path.join(ROOT, 'content');
const TEMPLATE_DIR = path.join(ROOT, 'template');
const DIST_DIR = path.join(ROOT, 'dist');
const PAGES = ['index', 'education', 'projects', 'life', 'plans', 'contact'];
const LANGS = ['kk', 'ru', 'en'];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function readFile(file) {
  return fs.readFileSync(file, 'utf8');
}

// Very small HTML escaper for text coming from the JSON content files.
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function tag(tagName, attrs, children) {
  return `<${tagName}${Object.entries(attrs || {})
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
    .join('')}>${(children || []).join('')}</${tagName}>`;
}

function navLink(href, label, current) {
  const attrs = current
    ? { href, 'aria-current': 'page' }
    : { href };
  return `        <li>${tag('a', attrs, [escapeHtml(label)])}</li>`;
}

function buildNav(c, pageId) {
  const toggle = `        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-menu">
          <span class="menu-toggle-label-open">${escapeHtml(c.nav.menuOpen)}</span>
          <span class="menu-toggle-label-close" hidden>${escapeHtml(c.nav.menuClose)}</span>
        </button>`;
  const links = [
    navLink('index.html', c.nav.home, pageId === 'index'),
    navLink('education.html', c.nav.education, pageId === 'education'),
    navLink('projects.html', c.nav.projects, pageId === 'projects'),
    navLink('life.html', c.nav.life, pageId === 'life'),
    navLink('plans.html', c.nav.plans, pageId === 'plans'),
    navLink('contact.html', c.nav.contact, pageId === 'contact')
  ];
  const list = `        <ul id="site-menu" class="nav-list">
${links.join('\n')}
        </ul>`;
  return { toggle, list };
}

function buildLangSwitcher(c, pageId) {
  const links = LANGS.map((code) => {
    const href = code === c.meta.lang ? `${pageId}.html` : `../${code}/${pageId}.html`;
    const current = code === c.meta.lang;
    const attrs = current
      ? { href, lang: code, hreflang: code, 'aria-current': 'true' }
      : { href, lang: code, hreflang: code };
    return `        <li>${tag('a', attrs, [escapeHtml(c.languageSwitcher.languages[code])])}</li>`;
  });
  return `      <ul class="lang-switcher" aria-label="${escapeHtml(c.languageSwitcher.label)}">
        <li class="lang-switcher-hint" aria-hidden="true">${escapeHtml(c.languageSwitcher.label)}:</li>
${links.join('\n')}
      </ul>`;
}

function placeholderPhoto(c) {
  return `      <figure class="hero-photo">
        <svg viewBox="0 0 4 5" role="img" aria-label="${escapeHtml(c.home.photoAlt)}" focusable="false">
          <rect width="4" height="5" fill="#e3efec"></rect>
          <circle cx="2" cy="1.8" r="0.7" fill="#0f5c4f" opacity="0.55"></circle>
          <path d="M0.6 5 A1.4 1.4 0 0 1 3.4 5 Z" fill="#0f5c4f" opacity="0.55"></path>
        </svg>
        <figcaption>${escapeHtml(c.home.photoCaption)}</figcaption>
      </figure>`;
}

function renderHome(c, pageId) {
  return `    <section class="hero">
      <div>
        <h1 class="fade-in">${escapeHtml(c.home.heading)}</h1>
        <p class="intro fade-in">${escapeHtml(c.home.intro)}</p>
      </div>
${placeholderPhoto(c)}
    </section>
    <section class="section">
      <h2 class="section-title">${escapeHtml(c.home.sectionsTitle)}</h2>
      <ul class="card-grid">
${c.home.sections
  .map(
    (s) => `        <li class="card">
          <h3><a href="${escapeHtml(s.href)}">${escapeHtml(s.title)}</a></h3>
          <p>${escapeHtml(s.description)}</p>
        </li>`
  )
  .join('\n')}
      </ul>
    </section>`;
}

function renderEducation(c, pageId) {
  const subjects = c.education.subjects.items
    .map(
      (s) => `        <li class="subject-item">
          <h3>${escapeHtml(s.name)}</h3>
          <p>${escapeHtml(s.description)}</p>
        </li>`
    )
    .join('\n');
  return `    <div class="page-header">
      <h1>${escapeHtml(c.education.heading)}</h1>
    </div>
    <section class="section" aria-labelledby="edu-university">
      <h2 id="edu-university" class="section-title">${escapeHtml(c.education.university.subtitle)}</h2>
      <p><strong>${escapeHtml(c.education.university.name)}</strong></p>
      <p>${escapeHtml(c.education.university.programme)}</p>
      <p>${escapeHtml(c.education.university.years)}</p>
    </section>
    <section class="section" aria-labelledby="edu-school">
      <h2 id="edu-school" class="section-title">${escapeHtml(c.education.school.subtitle)}</h2>
      <p>${escapeHtml(c.education.school.text)}</p>
    </section>
    <section class="section" aria-labelledby="edu-subjects">
      <h2 id="edu-subjects" class="section-title">${escapeHtml(c.education.subjects.subtitle)}</h2>
      <ul class="subject-list">
${subjects}
      </ul>
    </section>`;
}

function renderProjects(c, pageId) {
  const cards = c.projects.items
    .map(
      (p) => `        <li class="card">
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.problem)}</p>
          <p class="tagline">${escapeHtml(p.stack)}</p>
          <p><a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.projects.githubLink)}</a></p>
        </li>`
    )
    .join('\n');
  return `    <div class="page-header">
      <h1>${escapeHtml(c.projects.heading)}</h1>
      <p>${escapeHtml(c.projects.intro)}</p>
    </div>
    <section class="section">
      <ul class="card-grid card-grid--projects">
${cards}
      </ul>
    </section>`;
}

function renderLife(c, pageId) {
  const hobbies = c.life.hobbies.items
    .map(
      (h) => `        <li class="subject-item">
          <h3>${escapeHtml(h.name)}</h3>
          <p>${escapeHtml(h.description)}</p>
        </li>`
    )
    .join('\n');
  const list = (items) =>
    items.map((i) => `        <li>${escapeHtml(i)}</li>`).join('\n');
  return `    <div class="page-header">
      <h1>${escapeHtml(c.life.heading)}</h1>
    </div>
    <section class="section" aria-labelledby="life-hobbies">
      <h2 id="life-hobbies" class="section-title">${escapeHtml(c.life.hobbies.subtitle)}</h2>
      <ul class="subject-list">
${hobbies}
      </ul>
    </section>
    <section class="section" aria-labelledby="life-achievements">
      <h2 id="life-achievements" class="section-title">${escapeHtml(c.life.achievements.subtitle)}</h2>
      <ul class="list-plain">
${list(c.life.achievements.items)}
      </ul>
    </section>
    <section class="section" aria-labelledby="life-activities">
      <h2 id="life-activities" class="section-title">${escapeHtml(c.life.extracurricular.subtitle)}</h2>
      <ul class="list-plain">
${list(c.life.extracurricular.items)}
      </ul>
    </section>`;
}

function renderPlans(c, pageId) {
  const list = (items) =>
    items.map((i) => `        <li>${escapeHtml(i)}</li>`).join('\n');
  return `    <div class="page-header">
      <h1>${escapeHtml(c.plans.heading)}</h1>
    </div>
    <section class="section" aria-labelledby="plans-study">
      <h2 id="plans-study" class="section-title">${escapeHtml(c.plans.study.subtitle)}</h2>
      <ul class="list-plain">
${list(c.plans.study.items)}
      </ul>
    </section>
    <section class="section" aria-labelledby="plans-career">
      <h2 id="plans-career" class="section-title">${escapeHtml(c.plans.career.subtitle)}</h2>
      <ul class="list-plain">
${list(c.plans.career.items)}
      </ul>
    </section>`;
}

function renderContact(c, pageId) {
  const f = c.contact.form;
  return `    <div class="page-header">
      <h1>${escapeHtml(c.contact.heading)}</h1>
      <p>${escapeHtml(c.contact.intro)}</p>
    </div>
    <section class="section">
      <form class="contact-form" novalidate data-sending-message="${escapeHtml(f.sending)}">
        <div class="field">
          <label for="cf-name">${escapeHtml(f.name)}</label>
          <input id="cf-name" name="name" type="text" autocomplete="name" required placeholder="${escapeHtml(f.namePlaceholder)}" aria-describedby="name-error">
          <span id="name-error" class="field-error" data-message="${escapeHtml(f.nameError)}" role="alert"></span>
        </div>
        <div class="field">
          <label for="cf-email">${escapeHtml(f.email)}</label>
          <input id="cf-email" name="email" type="email" autocomplete="email" required placeholder="${escapeHtml(f.emailPlaceholder)}" aria-describedby="email-error">
          <span id="email-error" class="field-error" data-message="${escapeHtml(f.emailError)}" role="alert"></span>
        </div>
        <div class="field">
          <label for="cf-message">${escapeHtml(f.message)}</label>
          <textarea id="cf-message" name="message" required placeholder="${escapeHtml(f.messagePlaceholder)}" aria-describedby="message-error"></textarea>
          <span id="message-error" class="field-error" data-message="${escapeHtml(f.messageError)}" role="alert"></span>
        </div>
        <button class="button" type="submit">${escapeHtml(f.submit)}</button>
        <p id="form-status" class="form-status" role="status" hidden></p>
      </form>
    </section>
    <section class="section" aria-labelledby="contact-links">
      <h2 id="contact-links" class="section-title">${escapeHtml(c.contact.links.subtitle)}</h2>
      <ul class="list-plain">
        <li><a href="${escapeHtml(c.contact.links.githubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.contact.links.github)}</a></li>
        <li><a href="${escapeHtml(c.contact.links.linkedinUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.contact.links.linkedin)}</a></li>
      </ul>
    </section>
    <section class="section" aria-labelledby="contact-privacy">
      <h2 id="contact-privacy" class="section-title">${escapeHtml(c.contact.privacy.subtitle)}</h2>
      <p>${escapeHtml(c.contact.privacy.text)}</p>
    </section>`;
}

const RENDERERS = {
  index: renderHome,
  education: renderEducation,
  projects: renderProjects,
  life: renderLife,
  plans: renderPlans,
  contact: renderContact
};

function fill(template, replacements) {
  let out = template;
  for (const [key, value] of Object.entries(replacements)) {
    out = out.split(key).join(value);
  }
  return out;
}

function buildLanguage(template, c) {
  const lang = c.meta.lang;
  const outDir = path.join(DIST_DIR, lang);
  fs.mkdirSync(outDir, { recursive: true });

  for (const pageId of PAGES) {
    const page = c[pageId === 'index' ? 'home' : pageId];
    const nav = buildNav(c, pageId);
    const replacements = {
      '{{lang}}': lang,
      '{{pageTitle}}': page.title,
      '{{metaDescription}}': page.metaDescription,
      '{{root}}': '../',
      '{{pageId}}': pageId,
      '{{navLabel}}': c.nav.home,
      '{{skipToContent}}': c.nav.skipToContent,
      '{{navToggle}}': nav.toggle,
      '{{navList}}': nav.list,
      '{{siteName}}': c.meta.siteName,
      '{{langSwitcher}}': buildLangSwitcher(c, pageId),
      '{{pageHint}}': c.languageSwitcher.pageHint,
      '{{noCookies}}': c.footer.noCookies,
      '{{copyright}}': c.footer.copyright,
      '{{content}}': RENDERERS[pageId](c, pageId === 'index' ? 'index' : pageId)
    };
    const html = fill(template, replacements);
    fs.writeFileSync(path.join(outDir, `${pageId}.html`), html);
  }
}

function build() {
  const template = readFile(path.join(TEMPLATE_DIR, 'page.html'));
  for (const lang of LANGS) {
    const c = readJson(path.join(CONTENT_DIR, `${lang}.json`));
    buildLanguage(template, c);
  }

  const picker = readFile(path.join(TEMPLATE_DIR, 'language-picker.html'));
  fs.mkdirSync(path.join(DIST_DIR, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), picker);
  fs.copyFileSync(
    path.join(ROOT, 'assets', 'styles.css'),
    path.join(DIST_DIR, 'assets', 'styles.css')
  );
  fs.copyFileSync(
    path.join(ROOT, 'assets', 'script.js'),
    path.join(DIST_DIR, 'assets', 'script.js')
  );

  console.log(`Built ${LANGS.length} languages x ${PAGES.length} pages + language picker into dist/`);
}

build();
