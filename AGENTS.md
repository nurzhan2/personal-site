# AGENTS.md — instructions for AI coding agents

## Project
Personal website of Nurzhan Kalmurat (KBTU, Software Engineering TSIS #01).
Static site, 6 pages x 3 languages (kk, ru, en). Hosted on InfinityFree free hosting: static files only, no Node.js or database on the server.

## Map
- `content/en.json` — English texts (master). `content/ru.json`, `content/kk.json` — translations with the SAME keys.
- `content/site.json` — shared data: links, language list, page list, project repos and stacks.
- `build.js` — the only generator. Renders all HTML into `dist/`. Templates are functions inside it.
- `assets/` — `styles.css`, `main.js` (menu, reveal, language memory), `form.js` (contact form validation), `img/`.
- `public/` — files copied as-is into `dist/` (`.htaccess`, `robots.txt`).
- `tests/unit/` — node:test (build output, content parity, privacy, form logic). `tests/e2e/` — Playwright + axe.
- `docs/` — requirements, privacy, design, UML (Mermaid), testing, review, checkpoints.

## Commands
- `npm ci` — install dev tools (only dev tools; the site has no runtime dependencies).
- `npm run build` — generate `dist/`.
- `npm run lint` — ESLint + html-validate.
- `npm run test:unit` — unit tests.
- `npm run test:e2e` — end-to-end tests (set `CHROME_PATH` to use a system Chrome; `BROWSERS=chromium,firefox,webkit` for all engines; `BASE_URL` to test the deployed site).
- `npm test` — everything above. Run it before every commit.

## Rules
- Plain HTML/CSS/JS. Do not add frameworks, CDNs, external fonts, analytics or cookies.
- Never hard-code visible text in `build.js` or templates: add a key to ALL THREE content files.
- Escape every content value with `esc()`. Never insert user input with `innerHTML`.
- Keep `<html lang>` correct, one `<h1>` per page, translated `<title>` and meta description.
- CSS in `assets/styles.css` only (no inline styles). Keep contrast >= 4.5:1.
- Kazakh text must use Kazakh letters (ә ғ қ ң ө ұ ү һ і) and be reviewed by the owner; do not ship machine translation without review.
- Facts about the owner come only from `docs/02-content-privacy-ethics.md` (content inventory). Do not invent achievements, numbers or quotes.

## Never
- Never publish grades, GPA, student ID, birth date, address, phone or documents.
- Never commit secrets, passwords, FTP or hosting credentials. Deployment credentials live only in GitHub Actions secrets.
- Never deploy, push to `main` with failing tests, or change dependencies without saying why.
- Never run destructive commands (rm -rf outside `dist/`, force-push).

## Acceptance criteria
All AC-01 … AC-14 in `docs/01-requirements.md` must stay true. The traceability table is in `docs/05-testing.md`. A change is done when `npm test` passes and the related AC row is still "Pass".
