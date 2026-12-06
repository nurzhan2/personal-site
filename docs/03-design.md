# T3. Software design and UML models

## 1. Sitemap

```
/ (index.html)  ── language chooser (Қазақша · Русский · English) + 404.html
├── /kk/                      ├── /ru/                      ├── /en/
│   ├── index.html  Home      │   ├── index.html            │   ├── index.html
│   ├── education.html        │   ├── education.html        │   ├── education.html
│   ├── projects.html         │   ├── projects.html         │   ├── projects.html
│   ├── life.html             │   ├── life.html             │   ├── life.html
│   ├── plans.html            │   ├── plans.html            │   ├── plans.html
│   └── contact.html          │   └── contact.html          │   └── contact.html
```

19 HTML pages = 6 pages x 3 languages + language chooser (+ one shared 404 page).
Every page links to every other page of the same language (header navigation) and to the same page in the other two languages (language switcher).

## 2. Low-fidelity wireframes

See `docs/wireframes/wireframes.png` (desktop 1280 px and mobile 375 px). Summary:

Desktop:
```
+----------------------------------------------------------------+
| [NK] Nurzhan Kalmurat   Home Education Projects Life Plans Contact   [ҚАЗ|РУС|ENG] |
+----------------------------------------------------------------+
|  H1 Name                                   +-----------+       |
|  one-line intro                            |  photo    |       |
|  [See projects]  [Contact me]              +-----------+       |
|----------------------------------------------------------------|
|  [card: Education] [card: Projects] [card: Life] [card: Plans] |
+----------------------------------------------------------------+
| footer: © 2026 · GitHub · LinkedIn · privacy                   |
+----------------------------------------------------------------+
```
Mobile:
```
+-------------------------+
| [NK]     [ҚАЗ|РУС|ENG] [≡] |
+-------------------------+
|   +-------+             |
|   | photo |             |
|   +-------+             |
|   H1 Name               |
|   intro                 |
|   [See projects]        |
|   [Contact me]          |
|   card / card / card    |
| footer                  |
+-------------------------+
```

## 3. Architecture

Style: **static site generation with a layered structure** (content layer -> presentation layer -> build layer -> static release). There is no application server and no database at runtime, because the hosting is free InfinityFree and the content changes rarely.

| Layer | Files | Responsibility |
|---|---|---|
| Content (data) | `content/kk.json`, `ru.json`, `en.json`, `content/site.json` | All texts per language; shared data (links, page list) |
| Presentation | `src/templates/layout.html`, `src/templates/pages/*.html`, `src/assets/styles.css` | HTML structure and visual design, no texts hard-coded |
| Build | `build.js` (Node.js, no runtime dependencies) | Reads content + templates, escapes text, writes pages to `dist/` |
| Client behaviour | `src/assets/main.js`, `src/assets/form.js` | Mobile menu, reveal animation, remembering language, form validation |
| Release | `dist/` | Exactly what is uploaded to `htdocs` on InfinityFree |

Component diagram (class notation): `docs/diagrams/component-build.mmd`.

### Page / component structure
Each page = `layout.html` (skip link, header with logo, navigation, language switcher, main, footer) + one page partial. Shared components: navigation, language switcher, card, timeline item, project card, form field with error slot.

### Navigation
Header navigation with 6 items; the current page has `aria-current="page"`. On screens < 760 px the navigation collapses into a menu button (`aria-expanded`, `aria-controls`). A skip link goes to `#main`.

### Language-switching mechanism
Each language has its own folder and its own static HTML file. At build time the switcher of `/ru/projects.html` gets links to `/kk/projects.html` and `/en/projects.html`, so the visitor stays on the same page. `<html lang>` is `kk`, `ru` or `en`; `<link rel="alternate" hreflang>` connects the versions. The root page lets the visitor choose; the last choice is stored in `localStorage` only to highlight it (no forced redirect, works without JavaScript). Sequence diagram: `docs/diagrams/sequence-language-switch.mmd`.

### Storage approach
- Content: JSON files in Git (version history = content history).
- Runtime: no database, no cookies. `localStorage` keeps only the chosen language code (wrapped in try/catch).
- Contact form: nothing is stored; the browser opens the visitor's mail app (`mailto:`). Sequence diagram: `docs/diagrams/sequence-contact-form.mmd`.
- Backup: GitHub repository (source) + release tag + `dist` zip attached to the tag.

## 4. UML models (editable Mermaid sources)

| Diagram | File | Type required |
|---|---|---|
| Use-case view | `docs/diagrams/usecase.mmd` | use-case (extra) |
| Language switching | `docs/diagrams/sequence-language-switch.mmd` | **sequence** |
| Contact form | `docs/diagrams/sequence-contact-form.mmd` | sequence (extra) |
| Build components | `docs/diagrams/component-build.mmd` | **component / class** |

Rendered PNGs are in `docs/diagrams/*.png` and in the report.

## 5. Design decisions and trade-offs

**DD-01. Pre-built static pages per language instead of one page translated by JavaScript.**
- Chosen: build script writes `/kk/`, `/ru/`, `/en/` HTML files.
- Benefits: correct `lang` and translated `<title>`/meta in the HTML itself (screen readers, search engines, link previews); works with JavaScript disabled; nothing to run on the server; fast.
- Cost: 19 files instead of 6; a build step is needed after every content change; risk of forgetting to rebuild (mitigated by CI that builds and tests on every push).
- Rejected alternative: client-side i18n (one HTML + JS replacing text). Simpler at first, but the first paint shows the wrong language, `lang`/meta are wrong for crawlers, and it breaks without JS.

**DD-02. Contact form opens the visitor's mail app (mailto) instead of sending through PHP on the server.**
- Benefits: no server code, no stored personal data, no spam inbox, no SMTP password on hosting (nothing to leak). Free InfinityFree hosting limits PHP mail.
- Cost: the visitor needs a configured mail app; the message is not sent automatically. Mitigation: the status text says what happens and the email/LinkedIn link is shown as a fallback.
- Rejected alternative: third-party form service (Formspree etc.) — adds an external processor of visitor data and a dependency.

**DD-03. Vanilla HTML/CSS/JS with no CSS framework.**
- Benefits: small pages (< 100 KB), no dependencies to audit (SCA risk = 0 runtime packages), unique look (the brief fails identical sites).
- Cost: more CSS to write by hand; no ready components. Accepted because the site is small.

## 6. Reuse and licences

| Component | Where | Licence |
|---|---|---|
| bolt.new generated v1 (structure ideas) | first prototype only, rewritten | generated for me; my code |
| Inline SVG icons (GitHub, LinkedIn, arrow, menu) | `src/templates/layout.html` | drawn by me (simple paths) |
| System font stack | CSS | no font files distributed |
| Dev tools (not shipped): html-validate (MIT), linkinator (MIT), Playwright (Apache-2.0), @axe-core/playwright (MPL-2.0), ESLint (MIT), Lighthouse (Apache-2.0), mermaid-cli (MIT) | `devDependencies` only | listed in `LICENSES.md` |

Project licence: MIT for code; texts and photo © Nurzhan Kalmurat, not licensed for reuse.
