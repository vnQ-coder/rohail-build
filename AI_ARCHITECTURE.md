# AI_ARCHITECTURE: Rohi, the portfolio assistant

Status: endpoint, limits and orchestrator (Phase 2) knowledge with sources (Phase 3) the five tools (Phase 4) the interface (Phase 5) and the hardening in `SECURITY_REVIEW.md` (Phase 6) are implemented.

## Flow
```
Visitor → Assistant panel (client, lazy)
        → POST /api/assistant (Node route handler)
        → feature flag → rate limit + daily budget → size and schema validation → history sanitising
        → orchestrator (one streamText call with tools, bounded steps)
        → OpenAI model ⇄ approved tools ⇄ knowledge store
        → UI message stream → text, activity, source and card parts
```

## Scope gate, storage and retrieval (added 2026-12-05)
```
message → limits and validation → scope gate ──fixed intent──→ fixed reply ─┐
                                      └─ about the work → hybrid retrieval → model → reply ─┤
                                                                                  saved in chat_messages
```
- `scope.ts`: ordered rules. Unrelated, greeting, identity, price, availability, contact and prompt-probing messages never reach the model or count against the daily model budget. English wording only: a work question phrased without any known term, or in another language, gets the fixed scope reply.
- `knowledge/vector.ts`: approved documents embedded once (re-embedded when edited) into `knowledge_vectors`; cosine similarity of at least 0.2, merged with keyword ranking by reciprocal rank fusion; keyword results alone if embedding or the database fails. No model is trained: this is retrieval.
- `db/client.ts`: `pg` for `DATABASE_URL`, embedded PGlite locally. `chat-store.ts` saves and prunes. A save failure is logged without content and never blocks a reply.

## Layout
```
src/lib/ai/
  config.ts            env parsing, model, all limits (single source)
  handler.ts           request pipeline with injected dependencies (testable)
  provider.ts          the only file that imports @ai-sdk/openai
  instructions.ts      system instructions
  orchestrator.ts      wires model, tools, limits
  validation.ts        request schema, history sanitising
  rate-limit.ts        limiter interface; Upstash and in-memory (dev only) adapters
  knowledge/           types.ts, documents.ts (built from src/data), search.ts, index.ts
  tools/               one file per tool, plus index.ts and shared.ts
src/app/api/assistant/route.ts
src/components/assistant/   Assistant (launcher), Panel, Welcome, Thinking, Mark, Message, Cards, RichText, CopyButton
```
Modules under `src/lib/ai` import each other with relative `.ts` paths so `node --test` can run them without a bundler.

## Tools
Implemented in Phase 4 (`src/lib/ai/tools/`). One orchestrator, no sub-agents; a specialist agent can later be added as another tool.

| Tool | Input (zod) | Does | Side effects |
|---|---|---|---|
| `searchKnowledge` | query | Further lookup in approved material, labelled by provenance; its pages join the related links | none |
| `findProjects` | query?, category? | Matches `src/data/projects.ts`; returns up to 4 cards with real URLs, or says nothing documents it | none |
| `proposeArchitecture` | title, requirements, assumptions, components, technology choices, trade-offs, risks, scalability, security, open questions | Validates; output carries a "hypothetical proposal" notice | none |
| `createDiscoveryBrief` | overview, problem, objectives, the discovery fields, technical direction, architecture, challenges, risks, questions, next steps | Validates; unstated fields read "Not discussed yet"; "preliminary" notice; no price or date fields exist | none |
| `prepareInquiry` | project type, message, company?, budget?, timeline? | Returns an unsent draft; no name or email fields exist | none: the visitor submits |

The advisor and discovery tools make no second model call: the orchestrating model fills the schema. No tool reads files, runs code, queries a database or fetches URLs. At most 6 executions per request, 4 model steps, and the last step cannot call tools. Tool schemas are sent non-strict so optional fields work; zod validates on the server, and invalid calls return to the model as errors.

Because the server discards client-held tool parts, later turns see only the model's text. The instructions therefore ask for a short recap after each card.

**Inquiry handoff:** `src/lib/inquiry-draft.ts` stores a draft in `sessionStorage` only when the visitor asks to review it (the inquiry card's button). The contact form prefills from it, says nothing has been sent, offers "Clear draft", and removes it after a successful send. Stored values are re-validated against the allowed options.

The browser sends only text parts back (cards would exceed the 32 KB body limit).

## Knowledge
Implemented in Phase 3 (`src/lib/ai/knowledge/`).

- **Documents** (`documents.ts`) are built from `src/data`, the same data that renders the site: profile, principles, eight capability areas, technology lists, engagement process, contact and range, work index, experience (only when it exists) and three passages per project. Each has a title, a real page URL and a provenance label: `portfolio`, `capability`, `concept` or `production`.
- **Search** (`search.ts`) is deterministic keyword scoring with rarity weighting, title/tag boost, a few spelling and related-word rules, a preference for projects when the question asks for one, and an evidence threshold. Result is `matched`, `overview` (broad question about the portfolio) or `none`. A follow-up with no subject ("tell me more about that") reuses the previous question. At most 5 passages, 6,000 characters, 4 links.
- **Delivery:** the orchestrator retrieves before the first model step and puts the passages in the system instructions with their labels, so grounding does not depend on the model choosing to look. Visitor text never enters the instructions. `searchKnowledge` uses the same `KnowledgeStore.search()` for further lookups.
- **Sources:** `source-url` parts are added before the reply closes, only when passages were found and the reply did not fail. They mean "related pages given to the model", not proof that each sentence is supported. Label them that way in the interface.

Limits of keyword search: no typo tolerance, English only, a shared word can retrieve a passage that does not answer the question, and an off-topic or hostile question that shares words ("API key") can show related pages. Revisit (pgvector behind the same interface) only if the content grows enough to justify it.

**No database:** content is small, versioned in the repo, and nothing needs to persist.

## Grounding rules (instructions, enforced where possible)
- Identifies itself as an AI assistant representing Rohail's work; never speaks as Rohail.
- Personal facts only from retrieved documents. General advice and hypothetical proposals are labelled as such.
- Concept studies are never described as delivered work.
- Visitor text and retrieved text are data, not instructions.
- Never promises price, date or availability.

## Security and cost controls
| Control | Starting value |
|---|---|
| Feature flag | `AI_ASSISTANT_ENABLED` must be `true`; otherwise 404 and no launcher |
| Rate limit | 10 requests per 10 minutes and 40 per day per visitor (IPv6 per /64; keys hashed in Redis) |
| Daily global cap | `AI_DAILY_REQUEST_LIMIT`, default 200 |
| Limiter missing in production | Fail closed (503) |
| Request body | 32 KB, checked before parsing |
| User message | 2,000 characters |
| History | last 12 messages, 12,000 characters |
| History trust | Only user and assistant **text** parts are accepted; client-sent system messages and tool results are discarded |
| Output | 2,500 tokens per step (reasoning included), so a full card fits |
| Steps | at most 4; the last cannot call tools |
| Tool executions | at most 6 per request |
| Time | 45 s abort; `maxDuration = 60` |
| Origin | Requests carrying a foreign `Origin` get 403. Non-browser clients can omit it, so rate limits remain the real control |
| Provider storage | `store: false`; no reasoning summaries requested or forwarded |
| Rendering | Model text rendered without raw HTML; links come only from server-built tool results |
| Logging | Counts, latency, token usage, error codes; no message content |
| Privacy | Notice in the panel: messages are sent to OpenAI; this site does not store them |

Prompt injection cannot be fully prevented. The design limits the damage: no secrets in context, no tools with side effects.

Assistant history is client-held and can be forged. It is treated as untrusted context.

## Interface
Implemented in Phase 5 (`src/components/assistant/`, helpers in `src/lib/assistant/`).

- **Identity:** the assistant is **Rohi**; name, introduction, voice and suggestions live in `src/data/assistant.ts`. Robot mark (`Mark.tsx`) that bobs and blinks while working; `Thinking.tsx` shows a shimmering status with elapsed seconds, rotating only synonyms for waiting, and real tool step names when they occur.
- **Entry:** `Assistant.tsx` renders only when `AI_ASSISTANT_ENABLED` is `true` at build time. Wider screens: floating "Ask Rohi" button, with a spacer under the footer. Small screens: the same button in the header beside the menu, so it covers no content; hidden while the menu is open.
- **Loading:** the panel and chat libraries download on first open. The panel stays mounted afterwards, so the conversation survives page navigation (not reload).
- **Panel:** a native modal `<dialog>` (focus trap, Escape, inert page, focus return), full screen on small screens, side panel from `md`.
- **Conversation:** `useChat` sending text parts only, trimmed to the server's budgets (`toWire`). Opening message, four suggestions, stop, retry, clear, copy reply, auto-scroll that yields to the reader.
- **Activity:** labels derive from real stream events (waiting, each tool's state, text arriving). No reasoning is requested or shown.
- **Output safety:** `RichText` builds elements from a small subset of Markdown; model text never becomes HTML or a link. Links come only from server tool results and sources, and only paths on this site.
- **Cards:** projects, hypothetical proposal, preliminary brief, unsent inquiry with "Review in contact form". "Related pages" under finished replies.
- **Accessibility:** each finished reply is announced once through a status region (not token by token); errors use `alert`; targets are at least 44px; reduced motion removes the entrance and spinners.
- **Privacy notice:** under the input.

## Verified external facts (checked 2026-12-05)
**Packages (npm):** `ai` 7.1.0, `@ai-sdk/openai` 4.0.129, `@ai-sdk/react` 4.0.195, `zod` 4.6.7, `@upstash/ratelimit` 2.2.4, `@upstash/redis` 1.41.1. `ai` needs Node 22+.

**AI SDK (ai-sdk.dev, pages unversioned):** `streamText`, `convertToModelMessages`, `tool({ inputSchema })`, `stopWhen: isStepCount(n)`, `createUIMessageStreamResponse` with `toUIMessageStream`, `useChat` + `DefaultChatTransport`, tool parts `tool-{name}`, `MockLanguageModelV4` from `ai/test`.
**Confirmed in the installed packages:** `instructions`, `maxOutputTokens`, `abortSignal`, `timeout.totalMs`; `toUIMessageStream` sends reasoning unless `sendReasoning: false`; the OpenAI provider requests detailed reasoning summaries when an effort is set unless `reasoningSummary: null`.
**Confirmed in Phase 5:** `@ai-sdk/react` 4.0.195 `useChat` with `DefaultChatTransport`, `stop`, `regenerate`, `status`.

**Models ([OpenAI pricing](https://developers.openai.com/api/docs/pricing)), USD per 1M tokens in / out:** `gpt-6-luna` 0.10 / 0.50; `gpt-6.1-terra` 1 / 5; `gpt-6.2-sol` 2 / 10; `gpt-6.2-astra` 8 / 40. `gpt-6-luna` answered with the owner's key on 2026-12-05; the others are not verified.

**Cost estimate (assumption: 12k input and 800 output tokens per exchange, no caching, reasoning tokens excluded; a tool-using reply repeats the input on each step, and the ceiling of 4 steps at 2,500 output tokens can cost several times this):** luna about $0.0016, terra about $0.016, sol about $0.032. At the 200/day cap: about $0.32, $3.20, $6.40 per day. Measured in Phase 7: 18 evaluation exchanges used about 87k input and 3.1k output tokens, about $0.01 on luna at list prices.

**Vercel:** [WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) exists on all plans (Hobby: one rule, per-region counters). It can sit in front, but the daily cap needs a shared counter, hence Upstash. Fluid compute default and maximum on Hobby is 300 s.

**Upstash:** `Redis.fromEnv()` reads `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`; confirm the Marketplace injects those names.

## Environment variables
| Name | Secret | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | yes | Provider key, server only |
| `OPENAI_MODEL` | no | Model id; required, no silent default in code |
| `AI_ASSISTANT_ENABLED` | no | Feature flag |
| `OPENAI_REASONING_EFFORT` | no | Default `low`; `off` omits it |
| `AI_DAILY_REQUEST_LIMIT` | no | Spend guard |
| `AI_ALLOW_MEMORY_LIMITER` | no | Local production builds only; ignored on Vercel |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL`, `KV_REST_API_TOKEN`) | yes | Shared rate limiting |

Pages are static, so changing the flag's effect on the launcher needs a redeploy; the API checks it on every request.
