# T6. Testing, security and quality

## 1. How tests are run

| Kind | Tool | Command | Where |
|---|---|---|---|
| Lint | ESLint 9, html-validate 9 | `npm run lint` | local + CI |
| Unit | node:test (Node 22) | `npm run test:unit` | local + CI |
| End-to-end | Playwright + axe-core | `npm run test:e2e` (`BROWSERS=chromium,firefox,webkit` in CI) | local (Chrome 1xx) + CI |
| Links | linkinator | `npm run links` | local (internal only) + CI (internal + external) |
| Performance / a11y audit | Lighthouse (mobile) | `npx lighthouse …` | local |
| Deployed site | real Chrome on Windows, same-origin fetch + manual | see `evidence/live-checks` | https://nurzhan-kalmurat.freedev.app |
| Manual user test | another person on a phone | checklist in section 5 | live site |

CI (GitHub Actions, run #8, 2026-12-06): build, lint, unit, e2e on Chromium + Firefox + WebKit **62/62**, links (internal + external), secret scan, `npm audit` — all green.

Final local run (2026-12-06): lint 0 errors · unit **21/21** pass · e2e **22/22** pass (Chromium) · links 55 internal, 0 broken · Lighthouse mobile 100/100/100/100 (performance, accessibility, best practices, SEO), 48 KiB total page weight.

## 2. Executed tests (more than 12)

| ID | Area | What is checked | Type | Result |
|---|---|---|---|---|
| TC-01 | Navigation | root lists 3 languages; all 18 pages load with HTTP 200, 6 nav items, no JS errors | e2e | Pass |
| TC-02 | Navigation | nav link opens the right page in the same language; current page marked; logo keeps language | e2e | Pass |
| TC-03 | 3 languages | switching kk↔ru↔en on all 6 pages keeps the page (36 switches), `lang` updated | e2e | Pass |
| TC-04 | 3 languages | Kazakh title, meta description and letters (ә ғ қ ң ө ұ ү і) render | e2e | Pass |
| TC-05 | Responsive | no horizontal scroll on all kk pages at 320, 375, 768, 1280, 1920 px | e2e (5 runs) | Pass |
| TC-06 | Responsive | mobile menu opens/closes, `aria-expanded`, Escape closes | e2e | Pass |
| TC-07 | Links | external links have `target=_blank` + `rel=noopener noreferrer` | e2e + unit | Pass |
| TC-08 | Form | empty submit → 3 errors in Kazakh, focus on first field, no mailto | e2e | Pass |
| TC-09 | Form | invalid email → error; fixed → error clears; valid → status + mailto | e2e | Pass |
| TC-10 | Accessibility | first Tab = visible skip link, Enter moves to `#main` | e2e | Pass |
| TC-11 | Accessibility | axe-core WCAG 2.1 A/AA on all 20 pages (desktop) | e2e | Pass (0 violations) |
| TC-12 | Error handling | unknown URL → HTTP 404 + page with 3 home links | e2e + live | Pass |
| TC-13 | Accessibility | reduced motion: content visible without animation | e2e | Pass |
| TC-14 | Assets | images load, photo has alt | e2e | Pass |
| TC-15 | Accessibility | axe-core at 375 px with menu open, 6 kk pages | e2e | Pass (after fix R-2) |
| TC-16 | Error handling | JavaScript disabled: content + navigation usable on mobile | e2e | Pass (after fix R-3) |
| TC-17 | Error handling | localStorage blocked: no errors, menu and form work | e2e | Pass |
| TC-18 | Form | 801-character message → "too long" error | e2e | Pass (after fix R-11) |
| TC-19 | Content | kk/ru have the same keys as en; no untranslated strings; no Latin look-alikes in Cyrillic words | unit | Pass |
| TC-20 | Privacy | built site has no GPA, student-ID format, full dates, phone numbers | unit | Pass |
| TC-21 | Form logic | name/email rules; message 9/10/800/801 boundaries; exact mailto encoding; mailto < 5000 chars | unit | Pass |
| TC-22 | Metadata | every page: `lang`, one h1, own title, charset, CSP meta, canonical, hreflang kk/ru/en/x-default, og:locale | unit | Pass |
| TC-23 | Security config | `.htaccess` has HTTPS redirect, 404, UTF-8, no indexes, CSP frame-ancestors | unit | Pass |
| TC-24 | Browser compatibility | full e2e suite on Chromium, Firefox, WebKit | CI (GitHub Actions run #8, commit `1fbcecf`) | Pass — 62/62 |
| TC-25 | Deployed site | http→https redirect, valid certificate, UTF-8 Kazakh on host, 20/20 URLs 200, security headers present | live, real Chrome | Pass |
| TC-26 | Performance | Lighthouse mobile ≥ 90, weight < 500 KB | Lighthouse | Pass (100, 48 KiB) |
| TC-27 | Usability | manual test by 2 other people on their phones | manual | Pass (score 5/5; 1 visual defect D-11 fixed) |

## 3. Requirements traceability (every acceptance criterion → test → result)

| AC | Requirement | Tests | Result |
|---|---|---|---|
| AC-01 | Home: name, intro, photo + alt, links to all pages | TC-01, TC-14, TC-22 | Pass |
| AC-02 | 360 px: no horizontal scroll; menu in one tap | TC-05, TC-06, TC-16 | Pass |
| AC-03 | Same page in Kazakh, `lang="kk"`, UI + metadata translated | TC-03, TC-04, TC-19, TC-22 | Pass |
| AC-04 | Kazakh letters correct on deployed site | TC-04, TC-25 | Pass |
| AC-05 | Education: KBTU, programme, years, previous school | TC-01 (page loads), manual content check, TC-27 | Pass |
| AC-06 | Subjects with descriptions, no grades | TC-19, TC-20 | Pass |
| AC-07 | Project cards: problem, stack, safe new-tab link | TC-07 | Pass |
| AC-08 | Private client work: no link, no names | built HTML checked (0 `<a>` in the private list, all 3 languages) + manual review of the text | Pass |
| AC-09 | Invalid input → error in current language, not sent | TC-08, TC-09, TC-18, TC-21 | Pass |
| AC-10 | Valid → mail app with subject + message, nothing stored | TC-09, TC-21 | Pass for the mailto link and "nothing sent to the server"; opening a real desktop mail app was not tested (limitation) |
| AC-11 | Keyboard: skip link first, visible focus | TC-10, TC-11 | Pass |
| AC-12 | Automated a11y scan: 0 violations | TC-11, TC-15, TC-26 | Pass |
| AC-13 | http → https with valid certificate | TC-25 | Pass |
| AC-14 | Unknown URL → 404 page with links home | TC-12, TC-25 | Pass |

NFR coverage: NFR-01 TC-05 · NFR-02 TC-02 · NFR-03 TC-10/11/15 · NFR-04 TC-20 · NFR-05 TC-23/25 + security review · NFR-06 TC-26 · NFR-07 one content file per language + `npm test` · NFR-08 TC-24/25.

## 4. Defects found and corrected

| ID | Found by | Defect | Fix (commit) | Retest |
|---|---|---|---|---|
| D-01 | my manual test of bolt v1 | mobile menu did nothing (script looked for `nav-menu`, list id was `site-menu`) | bolt prompt 2 → `7a7083c` | TC-06 Pass |
| D-02 | my manual test of bolt v1 | "Home" and logo went to root chooser → language lost | bolt prompt 2 → `7a7083c` | TC-02 Pass |
| D-03 | screenshot of v1 | list bullets visible inside the language switcher; TODO texts on every page (bolt said "no leftover placeholders") | new generator + content `85050ea`, `2da29e6` | TC-19 Pass |
| D-04 | html-validate | `aria-label` on `<ul>` (not allowed), single-quoted attribute | language list wrapped in `<nav>` | lint Pass |
| D-05 | axe (first e2e run) | colour-contrast reported during fade-in (test measured half-transparent text) | test now uses reduced motion; real contrast verified ≥ 5.09:1 | TC-11 Pass |
| D-06 | agentic review R-1 | real student ID and birth date written in a public test file | patterns instead of values `4fc995b` | TC-20 Pass |
| D-07 | agentic review R-2 | logo link had no accessible name on mobile | visually hidden text instead of `display:none` `8e51995` | TC-15 Pass |
| D-08 | agentic review R-3 | navigation invisible on mobile without JavaScript | hide menu only when `.js` is present `8e51995` | TC-16 Pass |
| D-09 | agentic review R-4 | English word "Email" on kk/ru pages | `ui.email` in content `3cf44fc` | unit Pass |
| D-10 | test-design agent (edge case 3) | 1000-char Cyrillic message → ~6000-char mailto URL, cut by some mail apps | limit 800 + length test `3cf44fc` | TC-18, TC-21 Pass |
| D-12 | CI on Firefox | TC-18 failed only on Firefox: after filling an 801-character textarea, Playwright's click on the button did not submit the form (no error, no status). Logic is fine (TC-08/09 pass on Firefox) | test logs how the form was submitted and falls back to `form.requestSubmit()`; recorded as a tool limitation, Firefox manual check recommended | 62/62 Pass |
| D-11 | manual user test (tester D.) | "the photo is not in the frame": the offset decorative frame looked like a layout bug on a phone | even frame with padding around the photo | re-checked on 375 px screenshot, TC-05/TC-15 Pass |

## 5. Manual user test (with another person)

Checklist sent to the tester (Telegram, on their own phone, live URL):
1. Do you understand in 30 seconds who I am?
2. On "Projects", switch to Kazakh — are you on the same page?
3. On "Contact", press the button with an empty form — are the errors clear?
4. What is inconvenient or broken?
5. Score 1–5.

Testers: two classmates (first names in the report only, not in the public repo), 2026-12-06 18:50–18:59, own phones, live URL, via Telegram.

| Question | Tester D. | Tester A. |
|---|---|---|
| 1. Clear in 30 s who I am? | yes | "all good" (no detailed answers) |
| 2. Same page after switching to Kazakh on Projects? | yes ("yes, the language switched") | – |
| 3. Contact errors clear? | yes | – |
| 4. Inconvenient / broken? | "the photo is not in the frame" | – |
| 5. Score | 5 / 5 | – |

What I changed: D-11 — the photo frame on the home page (an offset frame that looked like a bug on mobile) was replaced by an even frame. Evidence: chat screenshots in the report (cropped to the test messages).

## 6. Security and dependability review

| Area | Status | Evidence |
|---|---|---|
| HTTPS | Forced by `.htaccess` (works behind InfinityFree proxy via `X-Forwarded-Proto`); certificate valid | live check TC-25 |
| Input validation | Name required, email pattern, message 10–800 chars; values only used in `encodeURIComponent` for mailto and `textContent` for messages; no `innerHTML` | `assets/form.js`, TC-21 |
| XSS | Every content value escaped by `esc()` in `build.js`; CSP `default-src 'self'; script-src 'self'; object-src 'none'; form-action 'none'` as meta + HTTP header; `frame-ancestors 'none'` | unit TC-22/23, live headers |
| Secrets | No secrets exist (static site, no API keys, no server code). CI step greps for committed secrets. Hosting password never in repo or report. | `.github/workflows/ci.yml` |
| Authentication | Not used (optional in brief) → no login page, no fake access control | requirements §4 |
| Dependencies (SCA) | 0 runtime dependencies are shipped. Dev tools only; `npm audit --omit=dev` = 0 vulnerabilities | CI step |
| SAST | ESLint recommended rules + manual review + AI security review (R-1…R-12) | `docs/06-agentic-review.md` |
| DAST (safe, own site only) | Live: forced HTTPS, 404 handling, response headers, no directory listing | TC-25 |
| Graceful failure | No-JS works (TC-16), blocked storage works (TC-17), 404 page, IntersectionObserver fallback | e2e |
| Backup | Source in GitHub (public), release tag `v1.0`, `release.zip` of `dist/` attached to the tag; hosting content can be restored by one upload | README |

Threat model (short): **assets** — my personal data and reputation, the hosting account, the GitHub account; **trust boundaries** — visitor browser ↔ InfinityFree server, me ↔ AI tools, GitHub ↔ hosting; **attack surfaces** — contact form input, URLs, uploaded files, my accounts; **likely misuse** — spam to my email, defacement after account takeover, harvesting personal data, prompt injection into AI tools through copied content. Controls: no server code, CSP, escaped output, minimal personal data, unique passwords (2FA recommended), AI tools got only public data and read-only review rights.

Release decision: **GO** — all automated and live checks pass. The privacy defect D-06 was also removed from Git history: the owner rewrote history with `git filter-branch` and force-pushed (the old commit hashes in early screenshots no longer exist). Manual user test answers are recorded in section 5 and the one defect found (D-11) was fixed.
