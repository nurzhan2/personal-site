# Teacher supervision checkpoints — review packages

The five checkpoints from the TSIS brief were **not held** with the teacher during the project. To make them possible to review later, each checkpoint below has a package: what the brief asks, what is ready (with links), my own self-review, and an empty field for the teacher. Nothing in the "Teacher feedback" fields was written by me.

---

## CP1 — Requirements approval
**Asked:** scope, public/private content, stories, criteria and backlog.
**Ready:**
- Scope, audience, goals, constraints, exclusions, risks — `docs/01-requirements.md` §1–5
- 11 FR, 8 NFR, 6 user stories, 14 acceptance criteria with IDs — §6–8
- Prioritized MoSCoW backlog, 2 sprints — §9–10
- Public / private / omitted classification — `docs/02-content-privacy-ethics.md` §2
**Self-review (end of sprint 1):** all minimum counts met (≥8 FR, ≥6 NFR, ≥6 US with Given/When/Then). Changed after review: added AC-13 (HTTPS) and AC-14 (404) because NFR-05 and FR-11 had no testable criterion; moved login to "Won't" so no fake login page is built.
**Teacher feedback:** ______________________ **Status:** ☐ approved ☐ changes needed

---

## CP2 — Design approval
**Asked:** sitemap, wireframes, UML, architecture, multilingual plan.
**Ready:**
- Sitemap and desktop/mobile wireframes — `docs/03-design.md` §1–2
- Use-case, 2 sequence diagrams, component diagram (Mermaid source + PNG) — `docs/diagrams/`
- Architecture, navigation, language switching, storage — §3
- 3 design decisions with trade-offs, reuse and licences — §5–6
**Self-review:** language switching chosen as pre-built pages per language (DD-01) because it keeps correct `lang`/metadata without JavaScript. Changed after review: contact form changed from PHP mail to mailto (DD-02) after checking that free hosting limits server mail.
**Teacher feedback:** ______________________ **Status:** ☐ approved ☐ changes needed

---

## CP3 — Prototype review
**Asked:** first deployed or local version, repository structure and identified risks.
**Ready:**
- bolt.new v1 (untouched) — commit `5be2efc`, screenshots `v1-*.png`, prompt + response in AI evidence (exchanges 2–3)
- First deployed version on https://nurzhan-kalmurat.freedev.app — live check #1
- Repository structure and `AGENTS.md`; risks R-01…R-06 in requirements §5
**Self-review:** v1 had 2 functional defects (menu, language lost on Home), placeholder text everywhere and a layout bug in the language switcher. Fixed with a focused prompt, then the generator was rewritten with real content. Risk R-04 (hosting delays) did not happen: HTTPS worked on the first day.
**Teacher feedback:** ______________________ **Status:** ☐ approved ☐ changes needed

---

## CP4 — Quality review
**Asked:** traceability, executed tests, defects, agentic review and corrections.
**Ready:**
- Traceability AC → tests → result; 27 test cases; defects D-01…D-10 — `docs/05-testing.md`
- Agentic review: 12 findings, 7 accepted / 3 corrected / 2 rejected with evidence — `docs/06-agentic-review.md`
- Security and dependability review, threat model, release decision — `docs/05-testing.md` §6
**Self-review (end of sprint 2):** every AC has at least one executed test with result "Pass". The review found a real privacy defect made by my own AI agent (D-06); it was fixed in code and removed from Git history.
**Teacher feedback:** ______________________ **Status:** ☐ approved ☐ changes needed

---

## CP5 — Launch review
**Asked:** public URL, final evidence, reflection and short demonstration.
**Ready:**
- Public URL https://nurzhan-kalmurat.freedev.app (HTTPS), releases `v1.0` and final `v1.1` (commit `1fbcecf`) with `release.zip`, `04_Demo.txt`
- Launch evidence (live checks, screenshots, Lighthouse) — report §8
- Reflection 400–600 words — `docs/08-reflection.md`
- Demo plan (3 min): root → kk home → switch to ru on Projects → contact form errors → mobile menu → show `AGENTS.md`, tests running, review table.
**Teacher feedback:** ______________________ **Status:** ☐ approved ☐ changes needed
