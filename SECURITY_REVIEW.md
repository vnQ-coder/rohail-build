# Security and production readiness (AI phase 6)

Reviewed 2026-12-05 against the code. Evidence comes from `npm test`, `npm run test:assistant`, `npm run test:assistant-ui` and `npm run test:e2e`; results are in `AI_PROGRESS.md`. No Upstash or Vercel service was used; a live OpenAI evaluation was added in phase 7.

## Fixed in this phase
| Finding | Risk | Fix |
|---|---|---|
| The Vercel Marketplace Upstash integration can supply `KV_REST_API_*` names, which the code ignored | Assistant would refuse everything after a correct-looking setup | Both namings accepted |
| One visitor could use the whole site-wide daily budget | Others locked out | 40 messages per visitor per day, besides 10 per 10 minutes |
| IPv6 visitors could rotate addresses within their network | Limits bypassed | Limits apply per /64 |
| Visitor IP addresses would be stored in Redis keys | Unneeded personal data | Keyed hashes |
| A hanging Redis call had no time limit | Requests stuck | 3 s per call, one retry |
| Contact route read the whole body before checking size | Memory abuse | 16 KB cap while reading |
| Contact limiter was per instance and ignored origin | Spam | Shared limiter when configured, foreign origins refused |
| No content security policy | Injected script could load or send data elsewhere | Same-origin policy (see below) |
| Misconfiguration only showed up at runtime | Silent outage or leaked secret | `npm run check:env -- --production` |

## Threats and controls
| Threat | Control | Remaining risk |
|---|---|---|
| API key exposure | Server only; client bundle scanned by tests; generic errors; no key or message content in logs | A key pasted into content files would be published |
| Cost abuse | Flag, per-visitor and daily limits, size caps, 2,500 tokens × 4 steps, 6 tool runs, 45 s abort, cancel on disconnect | A distributed attacker can exhaust the daily cap and disable the assistant for the day |
| Prompt injection | No secrets in context; no tool with side effects; visitor text never enters instructions; only text history accepted | A visitor can still talk the model into wrong statements **in their own session**. Only single hostile prompts have been tried live |
| Forged history | Non user/assistant roles, tool parts and files discarded | Forged assistant text is accepted as untrusted context |
| Hostile model output | No HTML parsing or images; a model-written link works only if it targets a known page of this site | A false claim in plain text |
| Unwanted actions | Inquiry tool only drafts; the visitor submits the form | none known |
| Cross-site use | Origin check, JSON content type, no CORS headers | Non-browser clients can omit Origin; limits are the real control |
| Privacy | Provider `store: false`, no transcripts kept, notice in the panel | OpenAI's own retention policy applies; review it before launch |

## Stored conversations (added 2026-12-05)
Messages and replies are now saved (`chat_messages`), without visitor address or its hash, and pruned after the retention period. `/privacy` and the chat footer say so. Visitors can type personal data into a chat, so restrict database access, keep backups within the retention period, and delete on request (`npm run chat:log -- --delete <id>`). SQL uses parameters only; the model has no database tool. The conversation id is chosen by the browser, so rows under one id are not proof of one visitor. Legal wording of the privacy page has not been reviewed by a lawyer.

## Content security policy
Everything must come from this origin: scripts, styles, fonts, images, connections. Framing and plugins are blocked. `'unsafe-inline'` remains for scripts and styles, because Next.js injects inline scripts into static pages and a nonce would force every page to render per request. So the policy limits what injected code could reach, but does not by itself stop inline injection. The site renders no visitor or model HTML. Vercel's preview toolbar will be blocked on preview deployments.

## Cost ceiling
Worst case per message is about 64k input and 10k output tokens (largest instructions measured: 9.9k characters; 4 steps; full history and repeated lookups). At the 200 per day cap, using the prices in `AI_ARCHITECTURE.md`: about $2.30 a day on `gpt-6-luna`, $23 on `gpt-6.1-terra`, $46 on `gpt-6.2-sol`. Typical use should be far lower; neither figure is measured. Also set a project budget in OpenAI, and lower `AI_DAILY_REQUEST_LIMIT` at first.

## Hosting assumptions
- Visitor addresses come from `x-real-ip` / `x-forwarded-for`. Vercel sets these. On another host a proxy must overwrite them, or per-visitor limits can be spoofed.
- Without Upstash, a deployed assistant returns 503. The contact form keeps working with per-instance limits.

## Deploying to Vercel
1. Create the project from this folder (a git repository is recommended; none exists yet).
2. Add Upstash Redis from the Marketplace.
3. Set environment variables from `.env.example`. Leave `NEXT_PUBLIC_SITE_URL` unset until there is a domain; never set `OPENAI_BASE_URL` or `AI_ALLOW_MEMORY_LIMITER`.
4. Deploy a preview with `AI_ASSISTANT_ENABLED=true`, run one real conversation, check the function logs and the Upstash keys.
5. Set an OpenAI budget, then enable production. Changing the flag needs a redeploy for the button to appear or disappear.

Optional: one Vercel Firewall rate rule on `/api/assistant` in front of the application limits.

## Still unverified
Behaviour under sustained attack with a real model (only single prompts E12-E17 were run live, see AI_QA.md); Upstash against a real database; any Vercel deployment; the 45 s time limit under real latency.
