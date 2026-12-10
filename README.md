# ROHAIL.BUILD

Premium engineering portfolio — Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, Lucide, React Three Fiber/Drei.

Requires Node 22.18 or newer (22.x or 24.x).

## Conventions
- All code is TypeScript/TSX.
- Style with Tailwind utilities. Design tokens live in the `@theme` block of `src/app/globals.css` (mirrored in `src/theme/tokens.ts` for WebGL and the Open Graph image). No component CSS.

## Checks
`npm run typecheck`, `npm run lint`, `npm test` (assistant unit tests), `npm run build`, `npm run test:assistant` (endpoint checks against the build, using a local stand-in for OpenAI), `npm run test:assistant-ui` (panel checks in Chrome; builds with the assistant on, so run `npm run build` afterwards), `npm run test:e2e` (needs a running server; set `BASE_URL`; for an assistant-off build also start that server with `AI_ASSISTANT_ENABLED=false`), `npm run test:qa` (layout, accessibility and loading sweep of the build), and `npm run test:evals` (live evaluation against a running server; costs money). Keep the Mac awake during browser tests.

## Rohi, the assistant
Name and voice: `src/data/assistant.ts`. Check configuration with `npm run check:env` (add `-- --production` before deploying). Security notes and deployment steps: `SECURITY_REVIEW.md`.

In `.env.local` set `AI_ASSISTANT_ENABLED=true`, `OPENAI_API_KEY` and `OPENAI_MODEL`. Then start the site and open "Ask Rohi". The button appears only when the flag was `true` at build or dev-server start. To chat from a terminal instead, run these in two terminals:
```bash
npm run dev
```
```bash
npm run ai:chat
```
Without Upstash, rate limiting is per process, which is accepted only for local work. Replies are grounded in material built from `src/data`, followed by related page links. It can find projects, lay out a labelled architecture proposal or discovery brief, and draft a contact inquiry that only the visitor can send. Design and limits: `AI_ARCHITECTURE.md`.

### How a message is handled
1. A rules gate (`src/lib/ai/scope.ts`) answers greetings, price, availability, contact and unrelated requests with fixed text. No model call.
2. Questions about your work or a visitor's project search your content by meaning (embeddings in pgvector) and by keyword.
3. The model writes the reply from those passages, limited to your work.
4. Every message and reply is saved in PostgreSQL and deleted after `CHAT_RETENTION_DAYS` (pruning runs when new messages arrive; `npm run chat:log -- --prune` forces it).

Read saved chats with `npm run chat:log`. Locally the database is embedded (`.data/`); deployed, set `DATABASE_URL` to a PostgreSQL with pgvector. Fixed facts Rohi quotes live in `src/data/business.ts`.

## Run locally
```bash
npm install        # on slow networks: npm i --fetch-timeout=900000 --fetch-retries=8
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

## Environment variables
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata, sitemap, robots (e.g. `https://rohail.build`) |
| `RESEND_API_KEY` | Resend API key. **Without it the contact form returns HTTP 503 and nothing is sent.** |
| `CONTACT_TO_EMAIL` | Inbox that receives inquiries |
| `CONTACT_FROM_EMAIL` | Verified Resend sender, e.g. `ROHAIL.BUILD <hello@yourdomain.com>` |
| `AI_ASSISTANT_ENABLED` | `true` enables `/api/assistant` and the on-site button (button needs a redeploy to change); anything else returns 404 |
| `OPENAI_API_KEY` | Secret, server only |
| `OPENAI_MODEL` | Required model id |
| `OPENAI_REASONING_EFFORT` | Default `low`; `off` for models without reasoning |
| `DATABASE_URL` | PostgreSQL with pgvector (`POSTGRES_URL` also works). Without it a deployed assistant saves nothing and uses keyword search |
| `CHAT_RETENTION_DAYS` | Default 90 |
| `OPENAI_EMBEDDING_MODEL` | Default `text-embedding-3-small`; `off` disables search by meaning |
| `AI_ALLOW_LOCAL_DB` | `true` lets a production build on your own machine use the embedded database |
| `AI_DAILY_REQUEST_LIMIT` | Model calls per UTC day, default 200 |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Shared rate limiting (`KV_REST_API_*` names also work); without them a deployed assistant returns 503 |

## Deploy (Vercel)
Import the repo, set the variables above, deploy. Any Node host works (`npm run build && npm start`).
The contact form uses Upstash for rate limiting when configured, otherwise a per-instance limit. See `SECURITY_REVIEW.md`.

## Content to supply (nothing was invented)
See `OWNER_INPUT.md`.

## Adding a real product
Collect the facts with `PORTFOLIO_INTAKE.md`, then add an entry with `provenance: "production"` to `src/data/production.ts`. Required: `slug`, `index`, `title`, `categories`, `status`, `summary`, `problem`, `engagement`, `year`, `contribution` (your role), `delivered`, `stack`. Everything else (context, challenge, architecture, decisions, results, team, links and so on) is optional and its section appears only when filled in. A category filter appears once a project uses that category. The work page, home page, product page and the assistant all read this one list.

An entry that is not cleared for publication goes in `src/data/drafts.ts` with `draft: true`. It appears under `npm run dev` only: production builds and the assistant leave it out.
