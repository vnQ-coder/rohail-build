# Agent handoff prompt: ROHAIL.BUILD

Paste everything below into the other agent. It describes the code on 2026-12-05, after AI phase 6.

---

You are joining an existing web project called **ROHAIL.BUILD**. Read this brief, then verify it against the code before changing anything. If the code and this brief disagree, the code wins; tell me about the difference.

## 1. What the product is

The personal portfolio of Rohail Butt, positioned as **"Rohail — Engineering Intelligence"**, "Full-Stack Product Engineer | AI Solutions Architect", with the core message "Complex problems. Engineered solutions." The audience is international founders and companies commissioning projects of roughly $3k to $10k+. The job of the site is to build trust, show engineering depth, explain business value and produce qualified project inquiries.

It is being extended with **Rohi**, an assistant about the portfolio and software projects. The server endpoint, knowledge search, source links, five tools and the on-site panel exist; it has only run against a stand-in model.

Out of scope so far: CMS, blog, auth, analytics, database.

## 2. Non-negotiable rules

- **Truthfulness.** Never invent clients, results, metrics, testimonials, employment history, project ownership, technologies or geographic reach. All four case studies are `provenance: "lab"` and labelled "Concept / Architecture study"; keep that unless the owner confirms real, disclosable work. Missing facts are listed in `OWNER_INPUT.md`.
- **TypeScript/TSX only** (strict). **Tailwind theme only:** utilities and `@theme` tokens, no component CSS. npm only.
- **Security.** No secrets or hardcoded credentials. Server-side validation is authoritative. Never claim an unconfigured integration works.
- **Verification.** Never report something as done or tested unless you ran it. Do not fabricate screenshots or browser results.
- **Accessibility and motion.** Keyboard access, visible focus and reduced-motion support must not regress. Content must never stay hidden if animation does not run.

## 3. Design system: "Obsidian Precision"

### Feel
Dark, architectural, editorial and calm. It should read like a senior engineer's technical dossier, not a template or a startup landing page. Confidence comes from oversized uppercase type, strict hairline grids, generous negative space and one sharp accent. One abstract metallic 3D object in the hero supplies the only spectacle. Copy is first person, direct and concrete, with no hype.

### Color (tokens in `src/app/globals.css`, Tailwind v4 `@theme`)
| Token | Hex | Role |
|---|---|---|
| `obsidian` | #090B0D | Page background, text on lime |
| `graphite` | #111418 | Alternate section bands, cards, inputs, footer |
| `surface` | #191E23 | Cells and nodes inside bands |
| `elevated` | #20262D | Hover surface on cards |
| `line` | #2A3036 | All borders and dividers |
| `ink` | #F4F4EF | Primary text (warm off-white) |
| `muted` | #A0A49C | Secondary text |
| `lime` | #C7FF4D | The only accent: primary CTA, index numbers, active states, one highlighted phrase per headline, focus ring, selection |
| `success` | #55D6A0 | Form success state |
| `danger`, `danger-soft` | see `globals.css` | Form errors |

`hairline` is a further faint line token. `src/theme/tokens.ts` mirrors the colors needed by WebGL, the Open Graph image and `themeColor`.

### Typography (via `next/font`)
- **Space Grotesk** (`font-display`): headings, bold or semibold, uppercase, tight leading (0.9 to 1.05) and negative tracking.
- **Geist** (`font-sans`): body copy, usually `text-muted`, relaxed leading.
- **Geist Mono** (`font-mono`): indices ("01"), badges, eyebrows and meta labels; small, uppercase, widely tracked (`font-mono text-eyebrow uppercase tracking-eyebrow text-muted`).
- Fluid sizes are theme tokens: `text-hero`, `text-hero-stack` (also bounded by viewport height, used by the four-line hero), `text-display`, `text-title-lg`.

### Layout
- Container: `mx-auto w-full max-w-site px-gutter`.
- 12-column grid with asymmetric splits (3/9, 5/6, 7/5).
- Section rhythm: `py-24 md:py-36`, a `border-b border-line`, and alternating obsidian and graphite backgrounds.
- Section header pattern (`SectionHeading`): mono "01 / Eyebrow" in 3 columns, display title plus intro in 9.
- Bento grids use `gap-px` over a `bg-line` parent to draw 1px separators. Avoid empty cells at every breakpoint.
- Radii: pills (`rounded-full`) for buttons, badges and chips; `rounded-lg`/`xl` for inputs and nodes; `rounded-2xl` for cards.
- Depth comes from tonal steps and borders, not drop shadows. Texture: faint vertical grid lines in the hero, a blurred lime glow behind the closing CTA.

### Components
- `ui/Button`: pill, min height 48px, `primary` (lime, hovers to ink) or `ghost` (bordered, hovers lime), arrow icon that nudges on hover, no label wrapping.
- `ui/Badge`: mono uppercase pill; tones `default`, `lime`, `success`.
- `ui/SectionHeading`, `ui/Reveal`.
- `ArchDiagram`: numbered conceptual architecture nodes; horizontal flow with arrows, or a 2x2 `compact` form. Used in place of project screenshots.

### Motion
- Easing cubic-bezier(0.22, 1, 0.36, 1) (`ease-precise`).
- Hero text enters with pure CSS (`animate-rise`, `animate-line-up`) so it paints without waiting for hydration.
- Below the fold, `Reveal` does a once-only fade and 28px rise, with small stagger delays.
- A 48s technology ticker that pauses on hover; short hover lifts and color shifts.
- Reduced motion: no animation, static ticker, no WebGL. `Reveal` carries `[@media(scripting:none)]` variants so content stays visible without JavaScript.
- No global `scroll-behavior: smooth` (it broke route changes and back-navigation). Only the Back to top link scrolls smoothly.

## 4. Technical architecture

**Stack:** Next.js 16 App Router (Turbopack), React 19, TypeScript 6 strict, Tailwind CSS 4, `motion`, lucide-react, three + React Three Fiber + drei, Resend, Vercel AI SDK 7 with `@ai-sdk/openai`, zod, Upstash rate limiting. Alias `@/` maps to `src/`.

```
src/
  app/          layout, pages, about/ work/ work/[slug]/ contact/, not-found, sitemap, robots,
                opengraph-image, globals.css
    api/contact/route.ts      contact form
    api/assistant/route.ts    assistant endpoint
  components/   Nav, Footer, ContactForm, WorkList, ProjectGrid, ArchDiagram, ui/, sections/, three/
    assistant/  launcher, panel, messages, cards (loaded on first open)
  data/         site.ts, projects.ts (4 lab studies), expertise.ts (8 areas)
  types/        content.ts
  theme/        tokens.ts
  lib/          seo.ts, contact-validation.ts, inquiry-draft.ts, http.ts, rate-limit.ts, env-check.ts, assistant/ (pure UI helpers)
    ai/         config, provider, instructions, validation, rate-limit, orchestrator, handler
      knowledge/  documents built from data/, deterministic search, sources
      tools/      searchKnowledge, findProjects, proposeArchitecture, createDiscoveryBrief, prepareInquiry
tests/          e2e.mts, assistant-http.mts, assistant-ui.mts, fake-openai.mts, bundle-scan.mts, unit/
scripts/        chat.mts (terminal client for the endpoint)
```

Modules under `src/lib/ai` (and the data files they import) use relative `.ts` paths so `node --test` runs them without a bundler.

**Assistant endpoint** (details and limits in `AI_ARCHITECTURE.md`): feature flag → configuration check (503 if key, model or acceptable limiter is missing) → origin and content type → per-visitor limit → capped body → validation that keeps only user and assistant text → daily cap → retrieval → one `streamText` loop with tools (none has side effects) → related-page links. Message content is never logged. Instructions forbid invented personal facts. To teach the assistant a fact, add it to `src/data`.

**Rendering:** Server Components by default. Client components are limited to Nav, BackToTop, ContactForm, WorkList, Reveal, ExpertiseExplorer, HeroVisual and HeroScene. Content is data-driven from `src/data/`; edit data before editing markup.

**Hero 3D pipeline** (`HeroVisual` and `HeroScene`):
1. The server renders a static SVG fallback.
2. WebGL loads only at 1024px and wider, with WebGL available and no reduced-motion preference.
3. The dynamic import (`ssr: false`) waits for page load, then 1500ms, then idle time.
4. Scene: metallic torus knot, lime wireframe icosahedron, local `Lightformer` environment (no network HDR), pointer tilt.
5. Rendering stops while off-screen, tab-hidden or scrolling.
6. A frame-rate watchdog returns to the SVG on slow devices.

These guards fix real failures (a starved main thread left scroll reveals invisible). Do not remove them casually.

**Contact flow:** `lib/contact-validation.ts` is shared by client and server. The API applies, in order: rate limit (5 per 10 minutes per IP, in memory) → 429; non-JSON content type → 415; bad JSON → 400; honeypot field `website` → fake 200; validation → 422; missing env vars → 503 saying nothing was sent; Resend failure → 502; success → 200. User input is HTML-escaped in the email.

**Navigation:** menu open state is derived from the pathname, so it closes on route change. While open, `main` and `footer` are `inert`; Escape closes and returns focus. The overlay sits outside `<header>` because `backdrop-filter` there would trap a fixed child.

**SEO:** `pageMeta()` per page, canonical URLs, Open Graph image, JSON-LD (Person, WebSite, CollectionPage, ProfilePage, CreativeWork), sitemap, robots (disallows `/api/`).

**Security headers** (`next.config.ts`): nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP, HSTS. A same-origin content security policy is applied in production; inline scripts remain allowed.

## 5. Run and verify

Node 22.18 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:assistant
npm run test:assistant-ui
npm run build
```

```bash
BASE_URL=http://localhost:3123 npm run test:e2e
```

The e2e script needs a server at `BASE_URL` (`npx next start -p 3123`) and a local Chrome. Other ports on this machine may belong to other projects: do not stop servers you did not start. `test:assistant` needs a fresh build and uses ports 3141 to 3143; `test:assistant-ui` builds with the assistant on and uses port 3144. Both call only a local stand-in for OpenAI.

Environment variables are documented in `.env.example` and `README.md`.

This folder is not a git repository, so there is no history to roll back to. Take care with destructive edits.

## 6. Current state

Project docs: `AI_IMPLEMENTATION_PLAN.md`, `AI_ARCHITECTURE.md`, `AI_TASKS.md`, `AI_PROGRESS.md` (latest verification results), `AI_QA.md`, `OWNER_INPUT.md`, plus the earlier `PROJECT_PLAN.md`, `TASKS.md`, `PROGRESS.md`, `QA_*.md`, `README.md`.

AI phases 0 to 7 and the TypeScript/theme migration are done. The assistant is called Rohi (`src/data/assistant.ts`). Security notes: `SECURITY_REVIEW.md`. Phase 7 results and what is still open: `AI_PROGRESS.md`.

Never tested: the Upstash limiter against a real database, Vercel deployment, Safari, Firefox, physical devices, screen readers, INP, real email delivery. Lighthouse has not been re-run since before the TypeScript migration.

### Waiting on the owner
See `OWNER_INPUT.md`: production work and experience facts, confirmed technology lists, social links, photo, Upstash, Resend, domain and Vercel project, approval for `git init`.

### Known gaps
- Without Upstash the contact limiter is per instance; visitor addresses are only trustworthy behind Vercel or a proxy.
- The content security policy still allows inline scripts (static pages).
- No real project imagery; diagrams stand in for it.

## 7. How to work

1. Read `globals.css`, `layout.tsx`, `data/` and the component you are changing.
2. Reuse existing tokens and primitives; add no new accent color or font.
3. After UI changes, check 320, 375, 768, about 836, 1024, 1280 and 1440px for overflow, clipped headings and misaligned cards. Long uppercase words in narrow cards have caused a real bug.
4. Check keyboard focus and reduced motion.
5. Run typecheck, lint, tests, build and e2e, and report exactly what you ran and what you did not.

Start by summarising your understanding in a few lines and listing any mismatch you find between this brief and the code. Then wait for my task.
