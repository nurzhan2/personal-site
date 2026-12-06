# personal-site

Personal website of **Nurzhan Kalmurat** — 3rd-year Computer Engineering and Software student at KBTU, Almaty.
Built for *Software Engineering — Teacher-Supervised Individual Study #01* (vibe-coded, then engineered).

**Live:** https://nurzhan-kalmurat.freedev.app · Қазақша / Русский / English

## What is inside
| Path | What |
|---|---|
| `content/*.json` | all texts in kk / ru / en + shared data |
| `build.js` | static site generator (no runtime dependencies) |
| `assets/` | CSS, JS (menu, reveal, form validation), images |
| `public/` | `.htaccess` (HTTPS redirect, 404, headers), `robots.txt` |
| `tests/` | unit (node:test) and end-to-end (Playwright + axe) tests |
| `docs/` | requirements, privacy, design + UML, testing, agentic review, checkpoints, reflection |
| `AGENTS.md` | instructions for AI coding agents |

## Run locally
```bash
npm ci
npm run build          # -> dist/
npm test               # build + lint + unit + e2e
npx serve dist         # or any static server
```
Requires Node.js 20+. E2E tests need a Chromium (`npx playwright install chromium` or `CHROME_PATH=/path/to/chrome`).

## Deploy (InfinityFree)
1. `npm run build`
2. Upload the **contents** of `dist/` (including `.htaccess`) into `htdocs/` with the InfinityFree File Manager or FTP.
3. Check https://nurzhan-kalmurat.freedev.app in all three languages.

## History
- `34ddb39` bolt.new v1, untouched (baseline from the first prompt)
- next commits: bolt fix (prompt 2), migration to the final generator, tests, review fixes — see `git log`.

## Licence
Code: MIT (see `LICENSE`). Texts and photo: © 2026 Nurzhan Kalmurat, not for reuse. Third-party tools: `LICENSES.md`.
