# ROHAIL.BUILD — Project Plan

## Objectives
Premium engineering portfolio for **Full-Stack Product Engineer | AI Solutions Architect**, aimed at international founders and companies commissioning $3k–$10k+ projects. Must build trust, show depth, communicate business value, and drive qualified inquiries.

## Scope
Routes: `/`, `/about`, `/work`, `/work/[slug]`, `/contact`, `/api/contact`, `sitemap.xml`, `robots.txt`, not-found, OG image.
Out of scope: CMS, blog, auth, analytics.

## Design direction — Obsidian Precision
Dark architectural backgrounds, oversized Swiss editorial type, abstract metallic 3D, restrained Electric Lime, asymmetric layouts, controlled bento, subtle depth, strong negative space, deliberate motion.
Tokens: obsidian #090B0D, graphite #111418, surface #191E23, elevated #20262D, lime #C7FF4D, text #F4F4EF, muted #A0A49C, border #2A3036, success #55D6A0.
Fonts: Space Grotesk (display), Geist (body), Geist Mono (labels).

## Technical architecture
- Next.js App Router (16), React 19, **TypeScript (strict)**, Tailwind CSS v4 (tokens in `@theme`), Motion, Lucide, React Three Fiber + Drei (lazy, client-only, static fallback).
- npm (no other lockfile present).
- Server Components by default; client components only for motion, nav, form, 3D.
- Data-driven: `src/data/{projects,expertise,site}.js`.
- Contact: `src/app/api/contact/route.js` — server-side validation, honeypot, in-memory rate limit, Resend when `RESEND_API_KEY` set; otherwise returns 503 with an honest message.
- SEO via Metadata API, JSON-LD (Person + WebSite + CreativeWork), sitemap, robots.

## Phases
01 Audit/Plan · 02 Design system · 03 Architecture · 04 Homepage · 05 Expertise · 06 Projects · 07 About · 08 Contact · 09 Motion/3D · 10 SEO · 11 Responsive · 12 Browser QA · 13 Production validation · 14 Creative review · 15 Delivery. See TASKS.md.

## Quality standards
No fabricated clients, metrics, testimonials, employment or ownership. Concept projects labeled. No secrets in code. Reduced-motion respected. No horizontal overflow 320–1440px. Build + lint pass.

## Acceptance / Definition of done
All routes resolve; build and lint pass; browser-verified at all breakpoints; no console errors; contact form validates and fails honestly without credentials; metadata on every page; blockers documented.

## Known risks
- Real experience/employment/photo/social URLs not supplied → placeholders clearly marked in `src/data/site.js` (TODO), nothing invented.
- Case studies are concept/architecture write-ups unless owner confirms real projects.
- Google Fonts requires network at build.

## External requirements
`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `NEXT_PUBLIC_SITE_URL`. GitHub/LinkedIn URLs, photo, verified bio.

## 2026-12-05 update
The project is evolving into ROHAIL.BUILD "Engineering Intelligence" with an AI assistant. `AI_IMPLEMENTATION_PLAN.md` is the current plan. Code is TypeScript/TSX and styling is Tailwind theme utilities only.
