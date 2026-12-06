# StoneIAM Academy

A self-paced, daily-paced web app for learning **Identity and Access Management** from zero to job-ready.

Open `index.html` in a browser, serve the folder with any static server, or use GitHub Pages (Settings → Pages → deploy from `main`, root). No build step, no backend. Progress is saved in your browser's local storage; use **Pace & backup** to copy a backup code or move progress to another device.

## What's inside

| Stage | Focus | Earns |
|---|---|---|
| 1. Core Foundations | AuthN vs AuthZ, RBAC/ABAC, least privilege, SoD, Joiner-Mover-Leaver, AD/LDAP/Entra ID, PowerShell & Python | IAM Trainee |
| 2. Authentication & Federation | MFA, passkeys/FIDO2, SSO, SAML, OAuth 2.0, OIDC & JWT, Conditional Access | IAM Analyst |
| 3. Governance, PAM & Cloud | IGA, access reviews, PAM, secrets & non-human identities, AWS/Azure/GCP IAM, Zero Trust & ITDR | IAM Engineer |
| 4. Career & Certifications | Roles, cert strategy, portfolio, interviews, trends | IAM Architect track |

Each stage has: full lessons (with key-point preview, "explain it" box, notes and a quiz), a randomised checkpoint quiz, a practical assignment, and a capstone project that gates the next stage.

**Learning tools**
- Animated path map that unlocks step by step, with stage-unlock celebrations
- Daily pace planner (minutes/day, days/week) with a full schedule, finish date, and ahead/behind tracking
- Daily progress check-in (minutes, confidence, one-sentence recall), streaks and a 12-week activity heatmap
- Spaced-repetition flashcards (Leitner boxes: 1, 2, 4, 8, 16, 32 days) that unlock as you finish lessons
- Focus timer (25/45 min blocks) that logs study minutes
- Interactive JWT decoder and a graded access-review exercise
- Hands-on lab guides: AD, OpenLDAP, Entra ID, Okta, Keycloak, AWS IAM, HashiCorp Vault, SCIM
- Certification tracks: Security+, SC-300, Okta, CyberArk, SailPoint, CIDPRO
- Searchable glossary, XP and role-based levels
- Missed quiz questions become extra flashcards, plus a "Weak spots" panel and a 7-day summary
- "Replan from today" when you fall behind, and a calendar reminder file for your study time
- Interview drill: 30 IAM interview questions with model answers
- Practice simulators: AWS policy evaluator and Conditional Access what-if
- Read lessons aloud, export all your notes as Markdown, light/dark switch
- Installable and offline-capable when served over HTTPS (for example GitHub Pages)

## Files

- `index.html`: layout and styles
- `content.js`: all course content (lessons, quizzes, flashcards, labs, cert tracks, sources)
- `app.js`: app logic (routing, pace, flashcards, path animation, storage)
- `extras.js`: interview drill question bank
- `sw.js`, `manifest.webmanifest`, `icon.svg`: offline support and install as an app
- `legal.js`: Privacy Policy and Terms of Use shown in the app (#privacy, #terms)
- `fonts/`: self-hosted fonts (SIL Open Font License), so no visitor data goes to a font service
- `_headers`: Netlify security headers and Content Security Policy
- `LICENSE`: content licence and trademark notice

Lesson text is original. Roadmap sources are cited in the app's **Sources** tab and as further reading on each stage.
