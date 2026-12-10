# AI_TASKS

`[ ]` not started · `[~]` in progress · `[x]` done and verified · `[!]` blocked

## Phase 0: audit and plan
- [x] AI-001 Inspect source, config, docs
- [x] AI-002 Baseline: lint, build, e2e 20/20, overflow sweep 9 routes × 15 widths
- [x] AI-003 Check package versions, models, platform docs
- [x] AI-004 Write plan, architecture, tasks, progress, QA documents

## Phase 0.5: TypeScript and Tailwind theme (owner addition)
- [x] TS-001 TypeScript 6 strict, type packages, `typecheck` script
- [x] TS-002 All source, config (`next.config.ts`) and e2e converted
- [x] TS-003 Custom CSS classes and inline styles replaced by theme tokens and utilities
- [x] TS-004 Style comparison before and after, e2e, sweep, no-script check
- Exceptions: `opengraph-image.tsx` uses style objects (its renderer has no stylesheet); `eslint.config.mjs` and `postcss.config.mjs` stay `.mjs` (tool config, no extra loader)

## Phase 1: content and positioning
- [!] AI-100 `git init`: recommended, awaiting owner approval
- [x] AI-101 Hero, description and CTA copy; remove unsubstantiated wording (D1)
- [x] AI-102 Expertise regrouped into the eight capability categories
- [x] AI-103 Content model: `provenance: "production" | "lab"`; Labs section; Production hidden while empty (D2)
- [x] AI-104 Case-study template: context, challenge, trade-offs, security and reliability; optional results and lessons
- [x] AI-105 SEO metadata; canonical URL fallback for Vercel
- [!] AI-106 Production entries, experience, verified technology list (owner)

## Phase 2: AI foundation
- [x] AI-200 Resolve `cross-spawn` advisory
- [x] AI-201 Install AI packages; confirm API names in installed types
- [x] AI-202 Config, provider, instructions
- [x] AI-203 `/api/assistant` with streaming, abort, error mapping
- [x] AI-204 Validation and history sanitising, with unit tests (`node --test`)
- [x] AI-205 Rate limiter and daily cap; flag
- [x] AI-206 Mock-model route tests; client bundle scan for secrets
- [x] AI-207 Live conversation with OpenAI (2026-12-05, local, see AI_QA.md)
- [!] AI-208 Check the Upstash limiter against a real database (needs credentials)

## Phase 3: knowledge
- [x] AI-300 Types and documents built from `src/data`
- [x] AI-301 Search with evidence threshold; unit tests
- [x] AI-302 Source references

- [!] AI-303 Verified professional information (production work, experience, confirmed lists) (owner)

## Phase 4: capabilities
- [x] AI-400 `searchKnowledge` · [x] AI-401 `findProjects` · [x] AI-402 `proposeArchitecture`
- [x] AI-403 `createDiscoveryBrief` · [x] AI-404 `prepareInquiry` and contact prefill with explicit submit (the "Review in contact form" button is part of AI-502)

## Phase 5: interface
- [x] AI-500 Launcher and dialog
- [x] AI-501 Streaming, activity, stop, retry, copy, clear
- [x] AI-502 Source, project, proposal, brief and inquiry cards
- [x] AI-503 Mobile, keyboard, focus, screen-reader labels, reduced motion (headless Chrome)
- [!] AI-504 Safari, Firefox, physical phones and a screen reader (needs devices/people)

## Phase 6: security and production
- [x] AI-600 Abuse and injection review (`SECURITY_REVIEW.md`)
- [x] AI-601 Shared limiter and body cap for the contact route
- [x] AI-602 Content security policy
- [x] AI-604 Environment check script; Vercel build variables simulated locally
- [!] AI-603 Vercel Preview and Production check (needs a project)
- [!] AI-208 also covers the visitor-day limit against real Upstash

## Owner requests during phase 6
- [x] UX-001 Assistant named Rohi with its own voice · UX-002 redesigned panel, thinking indicator, robot icon
- [!] UX-003 Owner confirms the name and personality wording

## Phase 7: QA and report
- [x] AI-700 Evaluation set run live and scored by the building agent (AI_QA.md)
- [~] AI-701 Accessibility (axe) and width sweep done; Lighthouse not run (needs a download)
- [x] AI-702 Documentation and final report (`FINAL_REPORT.md`)
- [x] AI-800 Category filters and real-product layout
- [x] AI-801 shadcn dropdowns and one shared form-control style
- [x] AI-900 Scope gate with fixed replies
- [~] AI-901 Conversations saved in PostgreSQL (verified with the embedded database; no hosted database yet)
- [x] AI-902 Retrieval by meaning with pgvector
- [x] AI-903 Shorter chat notice and /privacy page
- [~] AI-802 ShuttlePro: local draft; publication waits on the owner (OWNER_INPUT.md)
