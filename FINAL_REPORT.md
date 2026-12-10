# ROHAIL.BUILD: final engineering report

Prepared 2026-12-05. Status words: **Completed** (built and checked as described), **Partial**, **Not implemented**, **Blocked** (needs facts or accounts only the owner has).

> Updated after the scope gate, conversation database and vector retrieval were added: those changes supersede sections 4, 6, 7 and 9 where they differ. Current design: `AI_ARCHITECTURE.md`.

## 1. Executive summary
The portfolio is a typed Next.js site with Rohi, an assistant that answers from the site's own content, finds projects, proposes architectures, writes discovery briefs and drafts inquiries that only the visitor can send. It works locally, including with a live OpenAI model. It has **not** been deployed, and it shows no published real product yet.

| Area | Status |
|---|---|
| TypeScript and Tailwind theme | Completed |
| Positioning and content structure | Completed |
| Real products and verified history | Blocked (ShuttlePro is a local draft) |
| Assistant: endpoint, knowledge, tools, interface | Completed locally |
| Live model behaviour | Partial: one scored run of 18 cases |
| Shared rate limiting (Upstash) | Partial: code tested with stand-ins, no real database |
| Contact email delivery (Resend) | Blocked: no credentials |
| Vercel deployment | Not implemented |
| Accessibility and layout | Partial: automated checks only |
| Lighthouse | Not implemented: needs a download you have not approved |

## 2. Original application assessment
A Next.js 16 / React 19 site in JavaScript-only scope with five route groups, four concept case studies, a contact endpoint and 20 browser journeys. No database, authentication, unit tests or AI code. Detail: `AI_IMPLEMENTATION_PLAN.md`, `QA_AUDIT.md`.

## 3. Portfolio content changes
- Completed: new positioning; studies labelled "Concept / Architecture study"; unverified claims removed (listed in `OWNER_INPUT.md`); category filters; separate production and lab sections; added technologies you named (Go, Java, Rust, Elixir, Kotlin, Swift, Electron, plus Tauri as my reading of "Rust related desktop").
- Partial: ShuttlePro is written up from your intake as an unpublished draft.
- Blocked: employment history, lessons, results, links, photo.

## 4. Final architecture
Static pages plus two Node route handlers (`/api/contact`, `/api/assistant`). Content lives in typed files under `src/data` and drives both the pages and the assistant. Request path: flag, rate limit and daily budget, validation, history sanitising, one bounded `streamText` call with tools, streamed reply. Detail: `AI_ARCHITECTURE.md`.

## 5. Assistant capabilities
Completed: grounded answers with related pages, project finder, architecture proposal (labelled hypothetical), discovery brief (no price or date fields), inquiry draft, streaming, stop, retry, copy, clear, activity indicator tied to real events, privacy notice. The name "Rohi" and its voice are my draft for you to approve.
Partial: "Related pages" can list pages unrelated to the reply, including after a refusal.

## 6. Tools and knowledge
Five tools (`searchKnowledge`, `findProjects`, `proposeArchitecture`, `createDiscoveryBrief`, `prepareInquiry`); none reads files, runs code, queries a database or fetches URLs. Knowledge is built from site data, labelled by provenance, searched by deterministic keyword scoring. Known limits: English only, no typo tolerance.

## 7. Database decision
PostgreSQL with pgvector: saved conversations (90-day retention) and document embeddings. Embedded PGlite locally; a hosted database is needed when deployed (partial: none has been used yet). Redis (Upstash) holds rate-limit counters.

## 8. Security
Completed in code: server-only key, request and history validation, size caps, per-visitor and daily limits, hashed visitor keys, time limits, origin checks, content security policy, no HTML rendering of model output, allow-listed links.
Remaining: the policy still allows inline scripts; only single hostile prompts were tried live; limits unverified against real Upstash. Detail: `SECURITY_REVIEW.md`.

## 9. Cost control
Feature flag, model set by environment, low reasoning effort, 10 messages per 10 minutes and 40 a day per visitor, 200 model calls a day site-wide, 2,500 output tokens per step, 4 steps, 6 tool runs, 45-second limit. The 18-case live run used about 87k input and 3.1k output tokens, about $0.01 at list prices (billing not checked). Estimated worst case at the daily cap on `gpt-6-luna`: about $2.30 a day. Set a budget in OpenAI as well.

## 10. Environment variables
`NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `AI_ASSISTANT_ENABLED`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_REASONING_EFFORT`, `AI_DAILY_REQUEST_LIMIT`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_*` names), `DATABASE_URL`, `CHAT_RETENTION_DAYS`, `OPENAI_EMBEDDING_MODEL`. Purposes: `README.md`. Check with `npm run check:env -- --production`.

## 11. Files
There is no git repository, so no exact diff exists. Main areas:
- Assistant: `src/lib/ai/**`, `src/lib/assistant/**`, `src/app/api/assistant/route.ts`, `src/components/assistant/**`, `src/data/assistant.ts`
- Content and pages: `src/data/**`, `src/types/content.ts`, `src/components/**`, `src/app/**`, `src/app/globals.css`
- Tests and scripts: `tests/**`, `scripts/**`
- Documents: `AI_*.md`, `SECURITY_REVIEW.md`, `OWNER_INPUT.md`, `PORTFOLIO_INTAKE.md`, `README.md`

## 12. Tests
See the latest entry in `AI_PROGRESS.md` for the final counts. Suites: unit, typecheck, lint, build, endpoint (stand-in model), assistant interface (stand-in model, Chrome), browser journeys, layout and accessibility sweep, live evaluation (`AI_QA.md`).

## 13. Performance and accessibility
- axe: 0 violations on the pages swept at 375 and 1280 px; 135 page views with 0 layout findings.
- Lab loading readings at 375 px with throttling, taken in phase 7 before the later content changes: largest paint about 0.8 to 1.4 s, layout shift 0, long tasks about 100 to 380 ms, about 196 to 201 KB compressed JavaScript.
- Not checked: Lighthouse, Safari, Firefox, physical devices, screen readers, field data.

## 14. Vercel deployment
1. Put the project in git (needs your approval) and import it into Vercel.
2. Add Upstash Redis and a PostgreSQL with pgvector (for example Neon) from the Marketplace.
3. Set the variables in section 10. Never set `OPENAI_BASE_URL` or `AI_ALLOW_MEMORY_LIMITER`.
4. Deploy a preview with the assistant on, hold one real conversation, send one contact message, read the function logs.
5. Set an OpenAI budget, then promote. Changing the assistant flag needs a redeploy.

## 15. Outstanding issues
- Unrelated "Related pages" after some replies.
- One earlier endless reload on the development server stopped after a restart; the cause is inferred (stale server state after a configuration change), not proven.
- Full `npm audit` reports one low-severity item in a development-only lint dependency; production dependencies reported none.
- Technology lists are unconfirmed.

## 16. Owner actions
1. Answer the ShuttlePro checklist in `OWNER_INPUT.md`.
2. Confirm technology and capability lists, the assistant's name, and the wording listed in `OWNER_INPUT.md`.
3. Create Upstash, Resend, domain and Vercel project; set an OpenAI budget.
4. Supply roles, links and photo if you want them shown.

## 17. Recommended next improvements
1. Publish ShuttlePro once authorised: real work will do more than any further feature.
2. Show related pages only when the reply used them.
3. Deploy a preview and run Lighthouse, Safari and a phone check against it.
4. Add "Desktop app" to the contact form's project types, since desktop is now listed.
