# AI_PROGRESS

## 2026-12-05: Phase 0, audit and plan (done)
- Baseline before changes: lint and build clean, e2e 20/20, overflow sweep 9 routes x 15 widths clean (negative control flagged).

## 2026-12-05: Phase 0.5, TypeScript and Tailwind theme (done)
- TypeScript 6.0 (7.x is outside the lint tooling's supported range). `typecheck`, `lint`, `build` clean.
- Computed styles compared on 21 page/width snapshots before and after: one difference, an equivalent gradient string (`90deg` vs `to right`).
- e2e 20/20; sweep 9 x 15 clean; with JavaScript disabled nothing stays hidden; hero 3D confirmed rendering on the production build.

## 2026-12-05: Phase 1, content and positioning (done, owner facts pending)
- Hero: core message, identity line, four stacked words that scale with viewport height; CTAs under the copy, clear of the 3D object.
- Expertise regrouped into eight capabilities, each linking to the studies that show it.
- Project model: `lab` or `production`; labs cannot carry results (type error). Production section hidden while empty.
- Case studies: context, challenge, technology rationale, trade-offs, security and reliability. No results or lessons.
- Removed unverified claims (see OWNER_INPUT.md). Canonical URL now falls back to Vercel's build variables.
- Verified: typecheck, lint, build; e2e 23/23 (3 new checks); primary hero button visible at 1440x900, 1280x720, 836x900, 375x740, 320x640; screenshots of hero, work and a case study.
- Overflow sweep after Phase 1: 9 routes x 15 widths clean.
- Fixed in Phase 2: the expertise accordion still defaulted to a removed id, so no panel opened.
- Not verified: Lighthouse not re-run; canonical fallback not tested on Vercel; Safari, Firefox, devices, screen readers.

## 2026-12-05: Phase 2, AI foundation (done; live OpenAI reply blocked on key)
- Added `ai`, `@ai-sdk/openai`, `zod`, `@upstash/ratelimit`, `@upstash/redis`; `npm audit fix` cleared the `cross-spawn` advisory.
- `POST /api/assistant`: flag, configuration check, origin and content-type checks, per-visitor window, 32 KB body cap, history sanitising, daily cap, streamed reply, generic errors, content-free logs.
- Instructions carry a short profile built from `src/data`, with truth rules. No retrieval, sources or tools yet (phases 3 and 4). No on-site panel yet (phase 5); `npm run ai:chat` talks to a local server.
- Found by the HTTP check and fixed: the provider requested detailed reasoning summaries by default.
- Verified: typecheck, lint, build; unit and mock-model tests 10/10; `test:assistant` 10/10 (real route and provider against a local stand-in, including client bundle scan); e2e 23/23; chat script printed a stand-in reply; with the flag unset the local dev server returns 404; with an unreachable Upstash address both limiter calls throw (about 4 s), which the endpoint turns into 503.
- Not verified: any real OpenAI call (model access, reply quality, adherence to the truth rules, cost, latency); Upstash against a real database; Vercel; client disconnect cancelling a real upstream call.

## 2026-12-05: Phase 3, portfolio knowledge (done; content depth waits on owner)
- Knowledge documents derived from `src/data`, deterministic search with an evidence threshold, labelled passages in the instructions, related-page links in the stream; `npm run ai:chat` prints them.
- The engagement range now lives once in `src/data/site.ts`. Anchor targets got scroll margin. `package.json` is now `"type": "module"`.
- No new professional facts were added: none have been supplied. Capability and technology lists are still unconfirmed and are given to the model labelled "listed capability, not proof of delivered work".
- Verified: typecheck, lint, build; unit tests 18/18 (including seven unknown or off-topic questions that return no evidence and no links); `test:assistant` 12/12 (retrieved material reaches the upstream request, links stream, every knowledge page and anchor exists); e2e 23/23; `#strengths` anchor lands below the header at 721px; `npm audit --omit=dev` 0.
- Not verified: how a real model uses the material or admits missing facts (no key); 15-width sweep not re-run (only scroll margin changed in markup).

## 2026-12-05: Phase 4, specialised capabilities (done on the server; real model behaviour untested)
- Five tools behind one orchestrator: `searchKnowledge`, `findProjects`, `proposeArchitecture`, `createDiscoveryBrief`, `prepareInquiry`. Instructions say when to use each and keep documented experience, general knowledge and proposals apart.
- Contact form accepts an assistant draft from the tab's session storage; nothing is sent without the visitor pressing Send.
- Output ceiling raised from 1,200 to 2,500 tokens per step; at most 6 tool executions per request.
- Verified: typecheck, lint, build; unit tests 24/24; `test:assistant` 15/15 (tool call round trip through the real provider with a stand-in upstream, forced answer on the fourth step, invalid and unknown tool calls); e2e 27/27 (4 new draft checks); draft notice viewed at 800px; `npm audit --omit=dev` 0.
- Not verified: whether a real model picks the right tool, asks before proposing, keeps cards within the token ceiling, or invents no price in free-text fields (nothing in code blocks that); latency of multi-step replies against the 45 s limit; cost.
- No cards are drawn yet: `npm run ai:chat` prints tool results as JSON until the Phase 5 panel exists.

## 2026-12-05: Phase 5, interface (done against a stand-in model)
- Added `@ai-sdk/react`. Launcher, modal panel, streaming chat, activity, cards, related pages, stop, retry, copy, clear, privacy notice, "Review in contact form".
- Found by the browser tests and fixed: at 320px the floating button covered the main hero action; on small screens the entry now sits in the header.
- Verified: typecheck, lint; unit 29/29; `test:assistant-ui` 51/51 in headless Chrome (focus, Escape, markdown safety, clipboard, cards, navigation, stop, retry, provider error, offline, rate limit, 320/375/768/836/1280/1440, reduced motion, bundle scan with the panel built); screenshots reviewed; `test:assistant` 15/15 and e2e 28/28 on the normal build; `npm audit --omit=dev` 0.
- Not verified: any real model reply; Safari, Firefox, physical devices (including the on-screen keyboard), screen readers; Lighthouse; the 15-width sweep with the launcher on.


## 2026-12-05: Phase 6, security and production readiness (done locally; real services unverified)
- Fixes are listed in `SECURITY_REVIEW.md`: both Upstash variable namings, per-visitor daily limit, IPv6 grouping, hashed limiter keys, Redis time limit, hardened contact route, content security policy, `npm run check:env`.
- Owner requests: the assistant is named Rohi with a written personality (`src/data/assistant.ts`, owner to confirm), a robot icon, a thinking indicator tied to real waiting and tool steps, a new welcome screen and composer.
- Verified: unit 35/35, typecheck, lint; `test:assistant` 21/21; `test:assistant-ui` 54/54; e2e 29/29 with the assistant off; a simulated Vercel build (`VERCEL=1`) produced canonical and sitemap URLs from the Vercel project address with no launcher; a reply running past the time limit was cut off at about 45 s and the upstream request cancelled; `npm audit --omit=dev` 0.
- Not verified: real OpenAI reply, real Upstash, any Vercel deployment.

## 2026-12-05: Phase 7, QA, and follow-up requests
- Phase 7: live evaluation, axe and width sweep, fixes for markdown page links and text flush against box edges; development reload loop stopped after a restart (cause inferred). `FINAL_REPORT.md` written.
- Added: category filters and real-product layout, more technologies, shadcn dropdowns and one form-control style, ShuttlePro as a development-only draft (absent from shipped JavaScript and HTML; its source text is present in server source maps).
- Added: scope gate, saved conversations (PostgreSQL), retrieval by meaning (pgvector), shorter chat notice, `/privacy`.
- Not verified: any hosted database, Vercel, Lighthouse, Safari, Firefox, devices, screen readers.
- Final run: unit 50/50, lint, typecheck, e2e 31/31, assistant UI 55/55, endpoint 24/24 (includes saving in a production build), 150 page views with 0 findings, real key not in the client bundle.
