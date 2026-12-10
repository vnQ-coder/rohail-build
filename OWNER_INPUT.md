# OWNER_INPUT: facts only you can supply

Nothing below has been invented. Each item says where it goes.

## Real work added from your LinkedIn and résumé (2026-12-06)
Published: ten products (`src/data/production.ts`), four roles and education (`src/data/site.ts`), your GitHub and LinkedIn links, and the 2025 recognition. Your email address and phone number are not on the site.

Please confirm or correct:
- [x] **ShuttlePro promotion** confirmed by you: team lead the same year you joined (2021), so the site now says 2021. Your résumé's "2023" and "within 2 years" should be corrected to match.
- [ ] **ShuttlePro dates and role (rest).** The résumé says May 2021 to Oct 2025, promoted to team lead in 2023. LinkedIn says you were promoted "the same year" you joined. Your earlier intake said 2022 to 2025 and a five-person team, and I replaced it. The site says "promoted to team lead" with no year.
- [ ] **ShuttlePro and Kinectro overlap** (May 2021 to Dec 2023, shown as concurrent), as the résumé states.
- [ ] **Your employers and clients agree** to the products, and to naming Nebula Payments, Amotius and @Pay. Only what LinkedIn already shows is published: no source code, internal diagrams or customer data.
- [ ] **Figures** are shown as "Reported results" with a note that they are your own account. The résumé has more figures that LinkedIn does not (40% throughput, 35% P95 latency, 35% faster sync, 28% lower overhead, 45% faster APIs, 25% faster deployments, TypeScript and Next.js gains). They are not published; say if you want them.
- [ ] **AWS Solutions Architect Associate** said "in progress, Q3 2026", which has passed, so it is omitted. Tell me its status.
- [ ] The three GitHub projects are listed as "Experiment, open source". Confirm the repositories are public and you want them shown as products.
- [ ] Anything the résumé says that LinkedIn leaves out, such as "6 years", "2 solo products launched" or CQ Technologies' 5,000+ users, is not on the site.

## Content
| Needed | Where | Until then |
|---|---|---|
| More real systems, if any: your contribution, context, challenge, decisions and trade-offs | `src/data/production.ts` | Only what is there is shown |
| Verified roles: title, organisation, period, one-line summary | `experience` in `src/data/site.ts` | No Background section on About |
| Lessons you actually hold for any study | `lessons` on that project | No "What I learned" chapter |
| Confirmed capability and technology lists, including whether NestJS belongs | `src/data/expertise.ts`, `ticker` and `ecosystem` in `src/data/site.ts` | Current lists remain, unconfirmed |
| GitHub and LinkedIn URLs | `social` in `src/data/site.ts` | Links hidden |
| Photo | To be added | None shown |

The assistant (off by default) now reads the capability and technology lists and presents them as listed capabilities, not delivered work. Confirm or trim them before enabling it.

## Rohi's facts, database and privacy
- [ ] Your availability: `availability` in `src/data/business.ts`. Until then Rohi says it isn't published.
- [ ] Confirm the price wording (only the published range is quoted).
- [ ] A hosted PostgreSQL with pgvector (for example Neon from the Vercel Marketplace) and `DATABASE_URL`. Without it nothing is saved once deployed.
- [ ] Confirm 90-day retention and read `/privacy`.

## The assistant's identity
I chose the name **Rohi** and wrote its voice (`src/data/assistant.ts`). Change either to match you.

## Please check this wording
- Hero: "Complex problems. Engineered solutions." with "Rohail — Engineering Intelligence" above it.
- Contact: "Engagements are generally in the $3k–$10k+ range" (taken from your brief).
- "I work directly with founders and technical teams" (About).
- The business context, challenge, trade-offs and safeguards written for the four studies. They are design analysis, written for you to defend in a conversation: change anything you would argue differently.
- Removed as unverified: "enterprise-grade", GraphQL, search, analytics pipelines, push notifications, app store submission, the promise to share references, and personal reply promises.

## Services and accounts
- [~] `OPENAI_API_KEY`: set in `.env.local` and working with `gpt-6-luna` (2026-12-05). Still needed: add it in Vercel (never paste it into a chat) with `AI_ASSISTANT_ENABLED=true` and `OPENAI_MODEL`, and set a monthly budget in OpenAI
- [ ] Upstash Redis (Vercel Marketplace)
- [ ] Resend credentials
- [ ] Production domain and Vercel project
- [ ] Approval to run `git init`

## Technologies added at your request (2026-12-05)
Go, Java, Rust, Elixir, Kotlin, Swift and Electron, in the ticker, ecosystem and capability lists. Tauri was added as the reading of "Rust related desktop": remove it if you meant something else. The site presents these as capabilities; add real products (`PORTFOLIO_INTAKE.md`) to show proof. List only what you would be comfortable being interviewed on.
