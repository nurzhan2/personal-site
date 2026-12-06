# T7. AI workflow and agentic code review

## 1. Tools and models

| Stage | Tool | Model (as shown) | Role |
|---|---|---|---|
| Planning, requirements, design, implementation, tests | Claude (claude.ai, agentic cloud session = Claude Code harness) | Claude Opus 5.5 | my coding agent ("director → screenwriter") |
| First version (vibe coding) | bolt.new (Free plan, free tokens only) | not shown in UI | generated v1 + fixed 2 defects |
| Test design | Claude subagent | Claude Haiku | proposed test cases from the ACs |
| Code review | Claude subagent, read-only | Claude Sonnet | reviewer — a different model from the generator (Lecture 11 "model inverter") |

No paid subscription was bought.

## 2. Context engineering

Instead of vague prompts, every agent got: the requirements with IDs (FR/NFR/AC), the repository map (`AGENTS.md`), constraints (static hosting, no frameworks, privacy rules), the exact files or steps to look at, and the expected output format (file/line, evidence, smallest fix). bolt.new does not load `AGENTS.md` automatically, so the constraints were pasted into the prompt. The reviewer was told what it may run (build, unit tests, linters) and that it must not edit files (least privilege, human-in-the-loop).

## 3. Agentic review: findings and my decisions

The reviewer returned 12 findings (R-1 … R-12, full text in `03_AI_Evidence.pdf`, exchange 5). I verified each one myself before deciding.

| ID | Finding (short) | My verification | Decision | Result |
|---|---|---|---|---|
| R-1 | Real student ID + birth date in a public test file | `git grep` showed both values in `tests/unit/build.test.js:48` | **Accepted** | Replaced with format patterns (`4fc995b`). The owner then rewrote Git history (`git filter-branch`) and force-pushed, so the values are gone from the public history too |
| R-2 | Logo link has no accessible name on mobile | Ran axe at 375 px: `link-name: .logo` — confirmed | **Accepted** | `.logo__name` visually hidden instead of `display:none`; new e2e TC-15 (axe at 375 px) passes |
| R-3 | Navigation disappears without JavaScript | Playwright with JS disabled at 375 px: `#nav` not visible — confirmed | **Accepted** | Menu collapses only when `.js` class exists; TC-16 passes |
| R-4 | "Email" hard-coded in English on kk/ru pages | Read `build.js:194` — confirmed, breaks own AGENTS.md rule | **Accepted** | `ui.email` key in all 3 content files; root/404 texts moved to content |
| R-6 | Reveal animation hides content in print; sticky header covers anchors | Print preview showed empty cards below the fold — confirmed | **Accepted** | print reset + `scroll-margin-top` |
| R-9 | h1 → h3 heading jump on Projects and Plans | Read built HTML — confirmed | **Accepted** | titles are now h2 |
| R-12 | Duplicated `<head>`/CSP code in 3 places | Read `build.js` — confirmed | **Accepted** (refactoring) | one `CSP` constant and a `head()` helper |
| R-5 | Cache/security headers: `.js` MIME mismatch, no CSP header, stale CSS after deploy, add HSTS | MIME and stale-cache problems real; CSP header useful | **Corrected** | Applied expires for `text/javascript`/SVG/HTML and the CSP header, but instead of renaming files with hashes I added `?v=<content hash>` to asset URLs (simpler for File-Manager deploys). **HSTS not added**: SSL is terminated by InfinityFree on a shared free domain; if their free certificate lapses, HSTS would lock visitors out for a year |
| R-8 | Tests weaker than they claim | Read tests — true | **Corrected** | Agent wanted "no kk/ru string equal to en". Taken literally this fails on brand names and course codes (e.g. "Who Wants an Offer?", "Software Engineering (CSCI2208)"); I added the test with an explicit allow-list, and exact mailto expectations |
| R-11 | Error texts not live; `errLong` unreachable because of `maxlength` | `maxlength=1000` on textarea — confirmed | **Corrected** | Agent suggested `role="alert"` on each error; three alerts at once are noisy for screen readers, so I kept focus-to-first-error + `aria-describedby` and instead removed `maxlength` so the "too long" message can appear (limit 800, see D-10) |
| R-7 | Language switch drops `#hash`; no x-default / og:locale; no CSP on 404 | Checked — true | **Partly accepted / rejected** | Added x-default, og:locale, CSP on 404. **Rejected** keeping the `#hash`: only one anchor exists (`#privacy`), and changing all switcher links with JS would make the no-JS version behave differently |
| R-10 | Public email will attract spam; hosting cookie conflicts with privacy text | Checked live site: InfinityFree sets one technical cookie — confirmed | **Rejected** (email obfuscation) / **Accepted** (privacy text) | The email is already public on my GitHub profile, and JS obfuscation would hurt no-JS and screen-reader users. Privacy statement now honestly mentions the hosting's security cookie and localStorage |

Summary: **7 accepted, 3 corrected, 2 rejected** (requirement: ≥3 / ≥1 / ≥1).

## 4. Test-design agent: decisions

Accepted: no-JS test, blocked-storage test, x-default on every page, mixed-script check, mailto length check. Corrected: the agent guessed slugs like `/about/` and a "Send" button — tests were written against the real pages; its 44×44 px touch target is AAA, I use the AA 24×24 rule. Rejected: screenshot-diff baseline and CI certificate check through curl (InfinityFree bot protection blocks headless requests from CI).

## 5. bolt.new: what I verified and rejected

- bolt claimed "no leftover placeholders" while every page still had TODO text → claim rejected after my own check (D-03).
- bolt touched a third file (template) in the "two-defect" fix although I asked for the smallest change — accepted after reading the diff, because it was the same defect.
- bolt suggested "Add resume download" and "Add project filter tabs" → rejected (out of scope, privacy: a resume would contain the phone number).

## 6. Background-agent safeguards (if this work were delegated)

Branch or worktree only, never `main`; allowed files `content/`, `assets/`, `build.js`, `tests/`; allowed commands `npm ci`, `npm run build`, `npm test`; forbidden: network calls except npm registry, deployment, reading any credentials, force-push, dependency changes without note. Required output: diff, test log, build result, short risk note, PR. Human review and `npm test` green before merge; rollback = revert commit + re-upload previous `release.zip`.
