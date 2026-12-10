# QA_AUDIT

Severity: P0 critical · P1 major · P2 noticeable · P3 polish
Method: headless Chrome (puppeteer-core) against `next start`; in-app browser against `next dev` in earlier sessions; Lighthouse 12 (mobile + desktop presets). Not covered: Safari, Firefox, real devices, screen readers.

## Earlier sessions (details in TASKS.md defect log #1–16)
P0 build crash (`process` export shadowing); P1 OG image prerender, mobile menu overlay collapse, reduced-motion hidden sections, homepage perf 36; P2 focus/Escape/inert, form focus ring, small targets, etc. All fixed and re-verified.

## This session

| # | Sev | Area | Defect | Root cause | Repro | Fix | Verification |
|---|---|---|---|---|---|---|---|
| 17 | P1 | Home / perf | Nearly all scroll-reveal headings stayed invisible (20 of 29 at opacity 0) when the 3D scene was running on a slow renderer | Continuous 3D render loop starved the main thread so reveal observers/animations never completed; earlier tests passed only because that headless run had no WebGL | Headless Chrome with software WebGL, wait 5 s, scroll page, list headings with effective opacity < 1 | Frame-rate watchdog drops to static fallback on slow devices; rendering paused while scrolling, off-screen or tab hidden; lower geometry/DPR; 3D desktop (≥1024px) only | Same repro: 0 of 29 hidden. Lighthouse mobile perf 100 |
| 18 | P1 | Home layout | Selected Work rows 02 and 04 broke: diagram jumped above text, row wrapped | Conflicting Tailwind classes `md:col-span-5` + `md:col-span-6` on one element summed to 13 columns | View `/` at 1440 | Mutually exclusive column classes per row parity | Screenshot: rows alternate cleanly at 1440 and 1024 |
| 19 | P1 | Content | Site named technologies the owner never stated (Kubernetes, Terraform, TypeScript, Python, AWS, React Native) and claimed "worldwide" | Placeholder assumptions in data files | Read-through | Removed/generalised; TODO(owner) markers in `site.js` | `grep` finds none; copy reviewed |
| 20 | P2 | Navigation | New route started mid-page and back-navigation animated from top to saved position | Global `scroll-behavior: smooth` also applied to route changes and history restore | Scroll `/` to 2600, go to Work, back | Removed global smooth scroll; smooth only on explicit Back-to-top click (reduced-motion aware) | New route scrollY = 0; back restores exactly 2600 and 5200 instantly |
| 21 | P2 | Navigation | No back-to-top on a ~10,000px page | Missing feature | — | Footer `BackToTop` (works without JS) | scrollY 0 after click |
| 22 | P2 | Responsive | "ARCHITECTURE" step title overflowed its card at 1024px | 5-column grid too narrow below 1280 | Measure `scrollWidth > clientWidth` on h3 at 1024 | Grid 2→3→5 columns, last card spans to avoid empty cell | 1024: no clipped headings |
| 23 | P2 | Responsive | Project architecture diagram cramped/clipped at 768px | Diagram forced into ~300px column | Screenshot at 768 | Diagram only ≥1024; text full width below | Screenshot at 768 and 1024 |
| 24 | P3 | Responsive | Hero 3D fallback rings crossed the paragraph at 768–1023px | Visual at full opacity behind text | Screenshot at 768 | Dimmed below 1024px | Screenshot at 768 |
| 25 | P3 | Responsive | Hero CTA labels wrapped to 3 lines at 768px | Half-width column too narrow for two buttons | Screenshot at 768 | Stack CTAs at md, `whitespace-nowrap` on buttons | See QA_PROGRESS.md |
| 26 | P2 | Security | No security headers | Defaults only | `curl -I` | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, HSTS in `next.config.mjs` | Headers present on `/` |
| 27 | P2 | Tests | No automated regression tests | — | — | `tests/e2e.mjs` (`npm run test:e2e`, 20 checks) | 20/20 pass, re-run after each batch of fixes |

| 28 | P1 | Work page | Card heading "COMMUNICATION" overflowed its card at ~836px; badges and titles misaligned between cards | 7/5 column split made one card too narrow for a 36px uppercase heading; badges wrapped differently per card; content bottom-anchored | Reported by owner (screenshot at ~836px) | Equal 2-column grid, responsive heading size + `break-words`, stacked badges, top-aligned titles | Detector negative control flags the old failure; 9 routes x 15 widths clean; title tops equal in both rows at 768/836/1024/1440; screenshot; e2e 20/20 |

### Investigated and not defects
- Accordion title "overflow" of 5px at 375/320: rotated "+" icon bounding box, no visible overflow.
- Early axe run reporting one violation that never reproduced on re-run (unresolved; noted).

## Remaining risks
- 3D desktop-only; weak desktops fall back via watchdog (watchdog thresholds are heuristic, tuned in headless software rendering only).
- No strict CSP (needs nonce middleware; documented in `next.config.mjs`).
- Rate limiter is per-instance memory.
- Contact delivery unverified without Resend credentials.
- Copy: stack list and "starting around $3,000" should be confirmed by the owner.
- Not tested on Safari/Firefox, physical devices, assistive tech; frame rate measured only in headless Chrome (indicative).
