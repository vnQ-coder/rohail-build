# TASKS

Legend: `[ ]` not started · `[~]` in progress · `[x]` completed and verified · `[!]` blocked

## Phase 01 — Repository Audit
- [x] AUD-001 Inspect repo. AC: contents known. Verify: `ls`. Notes: empty directory, npm only (Node 22).
- [x] AUD-002 Decide stack/deps. AC: versions checked via npm. Notes: Next 16, React 19, Tailwind 4, Motion, R3F 9 + Drei 10.
- [x] AUD-003 PROJECT_PLAN / TASKS / PROGRESS created.

## Phase 02 — Design System
- [x] DES-001 Color tokens in `@theme` (globals.css). Verified: rendered in browser.
- [x] DES-002 Fonts via next/font (Space Grotesk, Geist, Geist Mono). Verified: woff2 requests 200, rendered.
- [x] DES-003 Layout primitives (`container-x`, grid-lines, sections). Verified.
- [x] DES-004 Button, Badge, SectionHeading, inputs. Verified in browser.
- [x] DES-005 Motion primitives (Reveal, reduced-motion aware). Verified animating; reduced-motion path NOT emulated.

## Phase 03 — Architecture
- [x] ARC-001 Layout, Nav, Footer. Verified desktop + mobile.
- [x] ARC-002 Data modules. 
- [x] ARC-003 Routes + not-found. Verified: all routes 200, unknown route 404.

## Phase 04 — Homepage
- [x] HOM-001..010 All 12 sections implemented and rendered. Verified visually at 1440 and 390; sections 5-12 spot-checked, not every section screenshotted at every width.

## Phase 05 — Expertise
- [x] EXP-001 Eight areas, accordion works (open/close verified via DOM).

## Phase 06 — Projects
- [x] PRJ-001..005 Listing, filter (verified), dynamic routes (4/4 200), architecture diagram, related, concept labels. No invented metrics.

## Phase 07 — About
- [x] ABT-001 About page implemented.
- [!] ABT-002 Social links, photo, experience timeline: hidden/TODO pending owner input (EXT-002).

## Phase 08 — Contact
- [x] CON-001 Form: client validation, error + (429/503) error state verified in browser. Success state NOT exercised (needs credentials).
- [x] CON-002 API: verified 422/400/415, honeypot 200, rate limit 429, unconfigured 503.
- [!] CON-002b Real email delivery UNVERIFIED — needs Resend credentials (EXT-001).
- [x] CON-003 Env vars documented in README/.env.example.

## Phase 09 — Motion and 3D
- [x] MOT-001/002 Hero reveal + section reveals verified.
- [x] MOT-003 Lazy 3D with static fallback, lite mode <768px, edge mask. Verified desktop + mobile. Reduced-motion fallback implemented, not emulated.

## Phase 10 — SEO
- [x] SEO-001..004 Verified via fetch: metadata, canonical, OG/Twitter, JSON-LD parses, sitemap (8 URLs), robots, one h1/page, no images missing alt. External validators (Rich Results) NOT run.

## Phase 11 — Responsive
- [x] RSP-001 Programmatic overflow check at 1440/1200/1024/768/390/320 on all 9 routes: no overflow, one h1 each.
- [~] RSP-002 Screenshots reviewed only at ~1440, ~800 (pane) and 390. 1200/1024/768/320 not visually reviewed.

## Phase 12 — Browser QA (built-in browser)
- [x] QA-001 Routes, nav, mobile menu, CTAs/links (all 200), form, filter, accordion, console, network exercised.
- [x] QA-002 Defects found and fixed: see log.

## Phase 13 — Production validation
- [x] VAL-001 `next build` passes (14 pages). [x] VAL-002 `eslint .` clean. [x] VAL-003 sitemap/robots resolve.
- [x] VAL-004 Accessibility: axe-core (wcag2a/2aa/21a/21aa + best-practice) on /, /about, /work, /contact, a case study and /nope at 1440, plus / and /contact at 390: 0 violations. Lighthouse a11y 100 on /, case study, /contact. Token contrast computed: all pairs >= 5.5:1. axe could not auto-resolve contrast where text overlaps the 3D canvas (17 "incomplete"); judged manually legible. Keyboard-only walkthrough DONE (see QA below); screen-reader testing NOT done.
- [~] VAL-005 Lighthouse (headless Chrome, mobile throttling, production build): /work/[slug] perf 100, /contact 99, home 70 (LCP 0.9s, FCP 0.9s, CLS 0, TBT ~3.3s). Remaining home TBT = three.js module evaluation (one ~3s task under 4x CPU throttle + software WebGL), deferred until after load/idle. Real-device numbers NOT measured. Best-practices 100, SEO 100.

## Phase 14 — Creative review
- [~] CRD-001 One pass done (hero legibility over 3D, diagram density). Further polish possible: real photo, real project visuals once supplied.

## Phase 15 — Delivery
- [x] DEL-001 README. [x] DEL-002 Docs updated.

## Keyboard-only and reduced-motion QA (headless Chrome via puppeteer-core, production build)
- [x] KBD-001 Tab order logical on /, /about, /work, case study, /contact, /nope; no traps; every stop has a visible 2px lime ring (steady state); skip link works.
- [x] KBD-002 Accordion (Enter/Space), work filter (Enter), contact form (Tab/type/select/Enter: validation moves focus to first invalid field with aria-invalid/describedby; valid submit reaches API and shows server message).
- [x] KBD-003 Mobile menu: Enter opens, Escape closes, focus returns to toggle, page content inert while open (no tab-through to hidden content), body scroll restored.
- [x] RM-001 prefers-reduced-motion: hero instant, no WebGL canvas (static SVG), 0 running animations/transitions ~0, ticker static, scroll-behavior auto, 0 hidden content on all routes (mobile) and home (desktop), no overflow.
- [x] RM-002 No-JS: 0 hidden content on /, /about, /work, /contact (noscript fallback).
- [x] SCR-wheel Real wheel scrolling slow+fast+reverse on /, /about, case study: all reveals complete, nothing re-hides, CLS 0.
- [ ] Not tested: real assistive tech (VoiceOver/NVDA), Safari/Firefox, physical touch device, real 60fps measurement.

## Blockers / external input
- [!] EXT-001 Resend credentials not provided → form returns honest 503 until configured.
- [!] EXT-002 GitHub/LinkedIn URLs, photo, verified experience not supplied.
- [!] EXT-003 Confirm whether any case study is real owned work; all labelled concept.

## Defect log (all fixed and re-verified unless noted)
1. `export const process` in site.js shadowed Node `process` → build crash. Renamed `engagementSteps`.
2. OG image div missing `display:flex` → prerender error. Fixed.
3. Lint: setState in effects (Nav, HeroVisual). Refactored to derived state / useSyncExternalStore.
4. Hero 3D overlapped copy on mobile → dimmed <768px; radial mask softens canvas edge.
5. Mobile menu overlay collapsed/transparent (fixed child of backdrop-filter header) → moved outside header. Re-verified.
7. Missing favicon (console 404, Lighthouse best-practices) → added `src/app/icon.svg`.
8. Non-descriptive "Read more" link (Lighthouse SEO) → "More about Rohail".
9. Placeholder contrast ~3.9:1 → raised to `text-muted/85`.
10. Homepage perf 36 (TBT 14s, LCP 17.9s): 3D deferred to idle after load, rendering paused offscreen/hidden tab; hero converted to CSS animation + Server Component (LCP 17.9s → 0.9s, perf → 70).
11. Form fields lost visible focus ring (`focus:outline-none`) → global lime ring restored.
12. Mobile menu: Escape lost focus to body; Tab could reach hidden content behind overlay → focus returns to toggle, main/footer set `inert` while open.
13. `transition-all` on buttons animated the focus outline from UA default → narrowed to colour/transform properties.
14. Nav/footer/back links only 18-20px tall → padded to >=24px targets.
15. P1: `Reveal` stayed `opacity:0` permanently for reduced-motion users (SSR hidden state + dropped props) → animates to visible with duration 0. Added `<noscript>` fallback.
16. `<br />` headings concatenated text ("ownershipof") → added spaces.
6. Compact architecture diagram too tall → 2x2 grid (code changed; not re-screenshotted).

## TypeScript and theme migration (2026-12-05)
- [x] All source, `next.config.ts` and e2e in TypeScript; `npm run typecheck`.
- [x] Styling through Tailwind theme only. Exceptions: Open Graph image style objects; eslint/postcss config stay `.mjs`.
- Later work is tracked in AI_TASKS.md.
