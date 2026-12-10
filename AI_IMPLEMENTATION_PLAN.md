# AI_IMPLEMENTATION_PLAN: ROHAIL.BUILD → Engineering Intelligence

Phase 0 audit and plan, 2026-12-05. Companion files: `AI_ARCHITECTURE.md`, `AI_TASKS.md`, `AI_PROGRESS.md`, `AI_QA.md`.

## Constraint change
The owner added two requirements mid-brief, replacing the brief's "JavaScript only":
1. **TypeScript/TSX for all code.**
2. **No custom styling:** Tailwind CSS with a proper theme.

Both are done (see `AI_PROGRESS.md`). They apply to everything built from here on.

## 1. Current architecture
Next.js 16 App Router, React 19, TypeScript 6 (strict), Tailwind CSS 4, Motion, lucide-react, three + React Three Fiber + drei, Resend. npm, Node 22.18+.

| Layer | Where |
|---|---|
| Routes | `src/app` (`/`, `/about`, `/work`, `/work/[slug]` SSG, `/contact`, not-found, sitemap, robots, OG image) |
| Server endpoint | `src/app/api/contact/route.ts` only |
| Components | `src/components` (`ui/`, `sections/`, `three/`) |
| Content | `src/data/{site,projects,expertise}.ts`, typed by `src/types/content.ts` |
| Logic | `src/lib/{seo,contact-validation}.ts` |
| Theme | `src/app/globals.css` (`@theme`), mirrored for WebGL/OG in `src/theme/tokens.ts` |
| Tests | `tests/e2e.mts` (20 journeys, puppeteer-core) |

No database, auth, analytics, unit tests, CI or AI code.

## 2. Existing routes and features
Home (hero with desktop-only 3D, trust strip, ticker, selected work, expertise accordion, philosophy, ecosystem, about preview, process, CTA), work list with category filter, 4 case studies with conceptual architecture diagrams, about, contact form with shared validation, honeypot and rate limit, mobile menu, SEO metadata and JSON-LD, security headers.

## 3. Design system
"Obsidian Precision": described in `AGENT_HANDOFF.md`. Tokens for colour, type, tracking, leading, gutter, container, easing and animation live in `@theme`. Primitives: `Button`, `Badge`, `SectionHeading`, `Reveal`, `ArchDiagram`.

## 4. Content quality

| Finding | Risk | Action |
|---|---|---|
| "enterprise-grade", "scale" in hero and site description | Unsubstantiated | Phase 1: replace with concrete capability language |
| Expertise capabilities, ecosystem and ticker lists (e.g. GraphQL, search, analytics pipelines, push notifications, store submission) | Never verified by owner | Owner confirms; unconfirmed items are removed before the assistant can cite them |
| "Detailed work history and references are shared during discovery" | Promises references | Owner confirms or remove |
| "Typical engagements start around $3,000", "read personally", "reply personally" | Unconfirmed commitments | Owner confirms |
| No production work, resume, timeline, photo or social links | Weak proof; assistant will have little to say about experience | Owner input (section 11) |
| NestJS and most specific technologies are undocumented | Assistant must answer "not documented" | Add only if substantiated |
| Case studies have problem, approach, architecture, stack, two decisions | Missing business context, challenge, trade-offs, security/reliability, results, lessons | Phase 1: add the first four as design intent. **Results and "what I learned" are owner-only** and stay absent for concepts |
| "Complex problems. Engineered solutions." not on the site | New core message | Owner decision D1 |

## 5. Performance and technical weaknesses
- Lighthouse (lab, pre-TypeScript, earlier session): perf 99 to 100, other categories 100 on tested pages. **Not re-run since.** INP never measured.
- Largest client chunk is about 1 MB (three.js), loaded late and only at 1024px and wider.
- Contact rate limiter is in memory, so ineffective across serverless instances.
- Contact route parses the body before bounding its size.
- Canonical URLs fall back to `localhost` if `NEXT_PUBLIC_SITE_URL` is unset, which would affect Preview and Production.
- No strict CSP.
- `npm audit --omit=dev`: one **critical** advisory, `cross-spawn` (via `drei` → `cross-env`), Windows command injection; not used at runtime here. Fix is available; scheduled as AI-200.
- Not a git repository, and no `.vercel/` or `vercel.json`: nothing in the folder shows an existing Vercel link, and there is no version history.
- Never tested: Safari, Firefox, real devices, screen readers, real email delivery.

## 6. Reuse
Reuse as is: theme, `Button`, `Badge`, `ArchDiagram` (for proposal cards), project data and slugs (tool source of truth), `contact-validation` (inquiry drafts must satisfy it), the route-handler error pattern, the e2e harness.

## 7. AI opportunities
Grounded Q&A about the portfolio; project finder returning real pages; discovery interview producing a brief; architecture proposals clearly labelled hypothetical; inquiry drafting that prefills the existing form.

## 8. Security and deployment considerations
Public, unauthenticated, costs money per request. Main threats: cost abuse, prompt injection, forged conversation history, fabricated personal claims, unsafe rendering of model output, leaking content in logs. Controls are in `AI_ARCHITECTURE.md`.

## 9. Preserve / improve / remove
- **Preserve:** identity, theme, routes, concept labels, 3D safeguards, reduced-motion and no-script behaviour, contact honesty (503 when unconfigured).
- **Improve:** positioning copy, expertise taxonomy, case-study depth, shared rate limiting, canonical URL handling.
- **Remove:** claims the owner cannot substantiate.

## 10. Phases
| Phase | Outcome | Blocked by |
|---|---|---|
| 0 Audit and plan | Done | none |
| 0.5 TypeScript + Tailwind theme (owner addition) | Done | none |
| 1 Content and positioning | Structure, copy, Production/Labs split, case-study template | Facts need owner; structure does not |
| 2 AI foundation | Streaming endpoint, config, validation, limits, flag | Live replies need `OPENAI_API_KEY`; mock-model tests do not |
| 3 Knowledge | Typed knowledge store, search, sources | Depth depends on owner facts |
| 4 Capabilities | Intelligence, advisor, explorer, discovery, inquiry draft | |
| 5 Interface | Assistant UI | |
| 6 Security and production | Shared limiter, budget cap, Vercel check | Upstash and Vercel project |
| 7 QA and report | Evals, a11y, performance, final report | Live evals need key |

## 11. Owner input checklist
- [ ] Resume or verified experience timeline (roles, employers, dates) approved for publication.
- [ ] Real systems you can substantiate: your contribution, stack, decisions, verified outcomes, what may be disclosed.
- [ ] Confirmed technology list per capability, including whether NestJS belongs.
- [ ] GitHub and LinkedIn URLs, photo.
- [ ] Services offered, engagement floor, response promise, references promise.
- [ ] Per case study: lessons you actually hold, if you want that section.
- [ ] `OPENAI_API_KEY` (set in `.env.local` and Vercel; never paste it into chat), model access, monthly budget.
- [ ] Upstash Redis (Vercel Marketplace), Resend credentials, production domain, Vercel project.

## 12. Decisions for the owner (defaults apply if not answered)
| ID | Decision | Default |
|---|---|---|
| D1 | Make "Complex problems. Engineered solutions." the hero headline? | Yes; current headline becomes the supporting line; "digital ecosystems" statement stays in the ecosystem section |
| D2 | Empty "Production Engineering" section before facts arrive | Hidden; everything shows as Engineering Labs |
| D3 | Rate limiting service | Upstash Redis |
| D4 | Starting model | `gpt-6-luna`, compared against `gpt-6.1-terra` in evals |
| D5 | Persist conversations | No |

## 13. Risks
| Risk | Mitigation |
|---|---|
| Thin verified knowledge makes the assistant unimpressive on experience questions | Honest "not documented" answers plus owner checklist |
| AI SDK 7 APIs differ from memory | Verify against installed type definitions before writing calls |
| Model price or availability changes | Model comes from env; verify access with the owner's key |
| Assistant bundle hurts current performance | Lazy-load panel on first open; measure before and after |
| No version control | Recommend `git init` before Phase 1; a tarball backup of the pre-TypeScript state exists only in a temporary folder |
