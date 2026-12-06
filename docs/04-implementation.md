# T4/T5. Vibe-coded implementation and three-language experience

## 1. From first prompt to release

| Step | What happened | Evidence |
|---|---|---|
| 1 | Requirements + design written before any code (FR/NFR/US/AC, sitemap, UML) | `docs/01-03` |
| 2 | **Initial prompt** to bolt.new built from those requirements (saved exactly) | `03_AI_Evidence.pdf` exchange 2 |
| 3 | **First usable output v1**: build.js, template, 3 JSON files, CSS, script — committed untouched | commit `5be2efc`, screenshots `v1-*.png` |
| 4 | Tested v1 myself → 2 functional defects + placeholder text + layout bug | `docs/05-testing.md` D-01…D-03 |
| 5 | Focused bolt prompt for the 2 defects (one issue per sentence, steps/expected/observed) | commit `7a7083c`, exchange 3 |
| 6 | Migrated to the final generator: real content, per-language structure, CSP, hreflang, 404, new design | `85050ea`, `2da29e6` |
| 7 | Tests, lint, CI, AGENTS.md | `057f5ca`, `a1d3c48` |
| 8 | Prototype deployed to InfinityFree (checkpoint 3) | live check #1 |
| 9 | Test design by second model + agentic review by third model → 10 fixes | `4fc995b`…`de271ab` |
| 10 | Final deploy, live checks, tag `v1.0` | live check #2 |

## 2. Code structure

- **Semantic HTML**: `header`, `nav` (main + language), `main`, `section` with `h2`, `footer`, `figure/picture` for the photo, `dl` for facts, `ol` for timelines, real `label`s for form fields.
- **Maintainable CSS**: one file, design tokens as CSS variables, no inline styles (html-validate rule `no-inline-style`), mobile breakpoints at 960 and 760 px.
- **JavaScript**: progressive enhancement only — `main.js` (menu, reveal animation, language memory), `form.js` (validation + mailto). The site works fully without JS.
- **Content separate from presentation**: all text in `content/{kk,ru,en}.json`; `build.js` contains no visible text (checked by a unit test for the case that the review found).

## 3. Clean-up of generated code

Removed from bolt v1: all `TODO` placeholder texts, the placeholder email `nurzhan.kalmurat@example.com`, the placeholder photo SVG, the unused `menuClose` label and `languageSwitcher.pageHint` footer text, the old `template/` files and `assets/script.js`, `node-starter` package name, bolt's `.bolt/` memory folder (not committed). No fabricated claims remain: every fact is in the content inventory (`docs/02`). No secrets exist. Runtime dependencies: none; dev dependencies are justified in `LICENSES.md`.

## 4. Three-language experience

- All essential content, navigation labels, buttons, form labels, validation messages, footer, 404 text, `<title>` and meta description exist in Kazakh, Russian and English (unit test TC-19 compares the key structure and flags untranslated strings).
- The language switcher is in the header of every page and links to the **same page** in the other language (TC-03: 36 switches pass). The current language is marked with `aria-current` and colour.
- `<html lang="kk|ru|en">`, UTF-8 (`meta charset`, `AddDefaultCharset UTF-8` in `.htaccess`), `hreflang` alternates + `x-default`, `og:locale`.
- Kazakh letters checked on the deployed site (TC-04, TC-25). Translations: English master written by me, Russian and Kazakh drafted with AI help, then reviewed by me (I am a native speaker of both). Consistent terms: "бэкенд-әзірлеуші", "ЖИ" (жасанды интеллект), "ҚБТУ".
- The root page lets visitors choose; the last choice is only highlighted (no forced redirect, so search engines and visitors always reach every language).
