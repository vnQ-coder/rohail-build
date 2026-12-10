# QA_PROGRESS

## Status: all achievable tasks complete; blockers QA-014, QA-015 and owner copy confirmation remain.

## Completed
Audit (deps/security) → visual review (4 widths) → fixes → scroll/nav tests → responsive sweep → security headers → e2e suite → regression after each batch → final idle-machine measurements.

## Defects this session: 11 found (#17–27 in QA_AUDIT.md), 11 fixed. Total across project: 27 found, 27 fixed (plus 1 unreproduced axe hit, unresolved).

## Final measurements (production build, idle machine, headless Chrome)
| Page / preset | Perf | A11y | BP | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home mobile | 99 | 100 | 100 | 100 | 1.1s | 130ms | 0 |
| Home desktop | 100 | 100 | 100 | 100 | 0.3s | 30ms | 0 |
| Case study mobile | 100 | 100 | 100 | 100 | 0.8s | 40ms | 0 |
| Contact mobile | 100 | 100 | 100 | 100 | 0.8s | 50ms | 0 |
| About mobile | 99 | 100 | 100 | 100 | 0.8s | 100ms | 0 |
Note: one run taken while the machine was loaded (load avg ~15) scored 81–89 with TBT 420–810ms on all pages, including pages with no 3D; re-measured idle → numbers above. Lighthouse is lab data, not field data. INP not measured.

## Scroll checklist
SCR-001 slow wheel ✔ · 002 fast wheel ✔ · 003 reverse ✔ · 004/005 reveals audited (all complete, none re-hide) ✔ · 006 parallax: none implemented (3D pointer tilt only) · 007 sticky header ✔ · 008 anchors ✔ · 009 back-to-top ✔ · 010 CLS 0 ✔ · 011 frame times: p95 16.8ms headless, indicative only · 012 touch swipes ✔ (headless emulation, not a device) · 013 reduced motion ✔ · 014 overflow ✔ · 015 re-tested after fixes ✔

## Test results
- e2e: 20/20 (re-run after fixes)
- keyboard: 0 stops without focus ring, 0 targets < 24px, menu focus/inert verified
- reduced motion: 0 running animations, 0 hidden content, no canvas
- responsive: 1280/1024/375/320 × 9 routes: no overflow, no clipped headings (one known false positive: rotated "+" icon)
- `npm audit --omit=dev`: 0 vulnerabilities; lint clean; build OK (15 routes)

## Addendum: text-fit sweep
`fit.mjs` (scratch tool, not in repo) checks every text node against its nearest card and the viewport/overflow-clipping ancestors. Validated with a negative control (forcing the old overflow is flagged). Result: 9 routes x 15 widths (320–1680 incl. 836) clean; no other overflow-type defects found.
