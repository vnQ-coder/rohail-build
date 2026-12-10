# QA_TASKS

Status: `[ ]` not started · `[~]` in progress · `[x]` completed and verified · `[!]` blocked
Method: headless Chrome via puppeteer-core against `next start` (production build); Lighthouse 12 mobile + desktop presets. Not run: Safari/Firefox, real devices, assistive tech.

| ID | Pri | Area | Task | Acceptance criteria | Verification | Status |
|---|---|---|---|---|---|---|
| QA-001 | P2 | repo | Dependency / unused code / security audit | 0 vulns, no unused deps | `npm audit`, import scan | [x] |
| QA-002 | P1 | all | Visual review: routes at 1440/1024/768/390 | Screenshots reviewed, defects fixed | full-page screenshots | [x] (320/375/1280 checked programmatically only) |
| QA-003 | P2 | home | Section variety / composition | Adjacent sections differ in composition | screenshots | [x] |
| QA-004 | P1 | copy | Remove unsupported claims | No unconfirmed tech/claims | grep + read-through | [~] owner must confirm stack list and "$3,000" |
| QA-005 | P1 | perf | 3D strategy; Lighthouse mobile + desktop | Perf >= 90; values recorded | lighthouse (idle machine) | [x] |
| QA-006 | P2 | scroll | SCR-001..015 | See QA_PROGRESS.md | wheel/touch scripts | [x] (see matrix) |
| QA-007 | P2 | nav | Back-to-top, anchors, history, sticky header | Works; no overlap | script | [x] |
| QA-008 | P2 | responsive | 1440/1280/1024/768/390/375/320 | 0 overflow, no clipping | script + screenshots | [x] |
| QA-009 | P2 | motion | Animation audit | Reduced motion clean; no stuck content | computed styles | [x] |
| QA-010 | P1 | security | Headers, form hardening | Headers present; server validation | curl, API tests | [x] (no strict CSP) |
| QA-011 | P2 | tests | Automated e2e | `npm run test:e2e` (tests/e2e.mts) passes | run | [x] 20/20 |
| QA-012 | P1 | all | Final re-review after fixes | All routes reopened | screenshots + scripts | [x] home at 1440/1024/768/390; other routes at 1440 and by script |
| QA-013 | P1 | a11y | Keyboard + reduced motion | see TASKS.md | puppeteer | [x] |
| QA-014 | P2 | a11y | Real screen-reader + Safari/Firefox testing | — | — | [!] not possible here |
| QA-015 | P2 | email | Real contact delivery | Email arrives | Resend creds | [!] needs credentials |
