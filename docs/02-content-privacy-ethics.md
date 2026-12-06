# T2. Content, privacy and ethical review

## 1. Content inventory (all three languages)

Every page exists in kk, ru and en with the same structure. Texts are stored in `content/kk.json`, `content/ru.json`, `content/en.json`. The English text is the master; Russian and Kazakh were translated with AI help and then reviewed by me.

| ID | Item | Page | Source of truth | Owner | Languages |
|---|---|---|---|---|---|
| C-01 | Name, one-line introduction | Home | Me | Nurzhan Kalmurat | kk/ru/en |
| C-02 | Portrait photo (`assets/nurzhan.webp`) | Home | Photo taken of me, provided by me | Nurzhan Kalmurat (I give permission to publish) | alt text in kk/ru/en |
| C-03 | University, school, programme, years | Education | KBTU academic transcript (official record) | KBTU / me | kk/ru/en |
| C-04 | Completed subject names | Education | KBTU academic transcript (names only, no scores) | KBTU | kk/ru/en |
| C-05 | Subject descriptions | Education | Written by me from course content | Me | kk/ru/en |
| C-06 | Previous school: Secondary School No. 15 named after Kenen Azirbayev, Burunday | Education | Me | Me | kk/ru/en |
| C-07 | Project descriptions and stack | Projects | My public GitHub repositories and README (github.com/nurzhan2) | Me | kk/ru/en |
| C-08 | Hobbies (freestyle wrestling, swimming) | Life | Me (stated in my GitHub profile) | Me | kk/ru/en |
| C-09 | Achievements (state scholarship 2026, ICPC 2026 participation, VR trainer shown at Satbayev University open day) | Life | KBTU order No. 440/s 31.08.2026; ICPC registration; my project README | Me | kk/ru/en |
| C-10 | Extracurricular / work (full-stack developer at Qorsa web studio, ICPC team) | Life | Me | Me | kk/ru/en |
| C-11 | Future plans | Plans | Me (my own goals, written as plans, not facts) | Me | kk/ru/en |
| C-12 | GitHub and LinkedIn links | Contact | My public profiles | Me | kk/ru/en |
| C-13 | Privacy statement | Contact | Written by me | Me | kk/ru/en |
| C-14 | Icons | all | Hand-written inline SVG (no third-party icon set) | Me | - |
| C-15 | Fonts | all | System font stack (no external font files) | - | - |

No photographs or information about other people are published. Client projects are described without client names, so no permission from other people is needed.

## 2. Classification of personal details

| Detail | Class | Reason |
|---|---|---|
| Full name (Kalmurat Nurzhan) | Public | Needed to identify the site owner |
| Portrait photo | Public | Provided by me for this purpose |
| University, programme, year of study | Public | Required content |
| Previous school (name + settlement) | Public | Required content; no street address |
| Completed subject names | Public | Required content |
| Grades, GPA, scores | **Omitted** | Brief forbids grades |
| Student ID | Private (only in the report sent to the teacher, not on the site or in the repo) | Private identifier |
| Date of birth | **Omitted** | Private identifier |
| Home address, village / town | **Omitted** | Brief forbids home address |
| Phone number | **Omitted** | Brief forbids phone number |
| Personal email | Public, shown only as the target of the contact form and GitHub/LinkedIn links | Contact method required; already public on GitHub |
| Transcript / documents | **Omitted** | Brief forbids documents |
| Client names, revenue, metrics of client projects | **Omitted** | Not my data to publish |
| Employer details beyond studio name | Omitted | Not needed |

## 3. Contact method

The Contact page uses a form that does not send data to any server. After validation the browser opens the visitor's own mail app with a prepared message (mailto). Nothing is stored on the hosting. Professional links (GitHub, LinkedIn) are also given. No phone number, messenger or address is shown.

## 4. Privacy and ethical risk assessment

| Risk | What could go wrong | Control in this project |
|---|---|---|
| Oversharing | Publishing grades, birth date, address, documents; small details together allow to find a person | Classification table above; privacy review before every deploy (test TC-16); no transcript on site |
| Copyright | Using photos, icons, fonts or template code without a licence | Own photo, own inline SVG icons, system fonts, own CSS; every reused component listed with licence in `LICENSES.md` |
| False claims | AI writes achievements or numbers that are not true ("hallucination"); I would be responsible for them | Prompt forbids invented achievements; every claim has a source in the content inventory; generated v1 placeholder text removed; client metrics not published |
| Bias in generated text | AI translation or text adds stereotypes, over-praise ("passionate rockstar developer"), gendered or culturally wrong words, or Kazakh text that sounds machine-made | Neutral, factual tone rule in AGENTS.md; I reviewed all Kazakh and Russian text; glossary for key terms |
| Account security | Losing hosting or GitHub account; secrets committed to repository | Unique passwords (2FA on GitHub and InfinityFree recommended as next step), no passwords or keys in repo (`.gitignore`, secret scan in CI), hosting password never written in the report; the hosting password was once visible in a screenshot during setup, so changing it after submission is planned |
| Third-party tracking | Trackers or external fonts collect visitor data | No analytics, no own cookies, no CDN, no external fonts. InfinityFree adds one technical anti-bot cookie — disclosed in the privacy statement |
| AI tool data | Personal data pasted into AI tools | Only public information was given to AI tools; transcript grades were not pasted into prompts |

## 5. Privacy statement (published on the Contact page, English master)

"This site itself sets no cookies and uses no analytics or trackers. The free hosting (InfinityFree) adds one technical security cookie to stop bots. Your chosen language is remembered only in your own browser (localStorage). The contact form does not send or store anything on this server: it only opens your own email app with the text you typed. I publish only information I chose to share; grades, documents and private contacts are not published."
