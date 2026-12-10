// Real work lives in production.ts. Every entry below is a LAB: a concept / architecture study
// written in design terms ("would", "is designed to"). No clients, metrics or results are claimed.
// PORTFOLIO_INTAKE.md lists what to collect. A category filter appears once a project uses it.
import { drafts } from "./drafts.ts";
import { productionEntries } from "./production.ts";
import type { Category, LabProject, ProductionProject, Project } from "@/types/content";

export const categoryOrder: [Category, ...Category[]] = ["AI", "Web", "Mobile", "Desktop", "Cloud & DevOps", "Backend"];

/** Only categories that at least one of these projects uses, in display order. */
export const categoriesIn = (list: Project[]) => categoryOrder.filter((c) => list.some((p) => p.categories.includes(c)));

const STUDY = "Concept / Architecture study";

const labs: LabProject[] = [
  {
    slug: "multi-workspace-order-platform",
    index: "01",
    provenance: "lab",
    title: "Multi-workspace Order Management Platform",
    categories: ["Web", "Backend"],
    status: STUDY,
    summary: "A SaaS order platform where each business operates in an isolated workspace with its own catalogue, team and workflow.",
    problem: "Growing sellers outgrow spreadsheets, but shared tools leak data between teams and cannot model different fulfilment workflows per business.",
    context: "Picture a service sold to many small and mid-sized sellers. Each one needs to trust that its orders and customers are invisible to the others, while the operator wants to run a single product rather than a copy per customer.",
    challenge: "Isolation has to hold on every query, export and background job, and each business needs its own order flow without forking the codebase.",
    architecture: [
      { label: "Web app", note: "Next.js, role-aware UI" },
      { label: "API", note: "Workspace-scoped, validated" },
      { label: "PostgreSQL", note: "Row-level tenant isolation" },
      { label: "Workers", note: "Queues for async jobs" },
    ],
    stack: [
      ["Next.js", "One codebase for the interface and its server routes."],
      ["Node.js", "Shares language and validation rules with the interface."],
      ["PostgreSQL", "Transactions for orders, and row-level security as a second isolation layer."],
      ["Redis", "Holds queues and short-lived cache entries, keyed by workspace."],
      ["Docker", "The same build runs in development and production."],
    ],
    approach: [
      "Workspace-scoped tenancy enforced at the data layer, not only in the UI.",
      "Role-based permissions per workspace (owner, operator, viewer).",
      "Order lifecycle modelled as an explicit state machine with an audit trail.",
      "Background workers for notifications, exports and integrations.",
    ],
    decisions: [
      ["Tenancy model", "Shared schema with enforced workspace keys keeps operations simple while isolation is verified by tests."],
      ["Order state machine", "Explicit transitions prevent impossible states and make every change auditable."],
    ],
    tradeoffs: [
      ["Shared schema over a database per tenant", "Cheaper to run and migrate, but one missing filter is serious, so isolation needs database policies and tests."],
      ["Configurable states over free-form workflows", "Predictable and auditable, but unusual processes need a new state to be designed."],
    ],
    safeguards: [
      "Workspace identity comes from the authenticated session, never from request input.",
      "Cross-workspace access attempts are covered by automated tests.",
      "Every state change records who made it and when.",
      "Background jobs carry their workspace and are safe to retry.",
    ],
  },
  {
    slug: "high-volume-processing-system",
    index: "02",
    provenance: "lab",
    title: "High-Volume Backend Processing System",
    categories: ["Backend"],
    status: STUDY,
    summary: "A queue-driven pipeline designed to ingest, validate and process large bursts of work without losing or duplicating it.",
    problem: "Burst traffic overwhelms synchronous request handlers, and retries after failure create duplicate side effects.",
    context: "Think of imports, webhooks or end-of-day batches: work arrives in waves, and a lost or doubled item shows up as a wrong invoice or a repeated message to a customer.",
    challenge: "Accepting work quickly while guaranteeing that every item takes effect once, even when workers crash halfway.",
    architecture: [
      { label: "Ingest API", note: "Validate, enqueue, acknowledge" },
      { label: "Queue", note: "Durable, partitioned" },
      { label: "Workers", note: "Idempotent, horizontally scaled" },
      { label: "Store + metrics", note: "Results, lag, errors" },
    ],
    stack: [
      ["Node.js", "Suited to I/O-heavy workers that spend their time waiting."],
      ["Redis", "Backs the job queue, with persistence configured for durability."],
      ["PostgreSQL", "Unique constraints make duplicate effects impossible to commit."],
      ["Docker", "Workers scale by running more of the same image."],
      ["Observability", "Queue depth, age and error rate show trouble before users do."],
    ],
    approach: [
      "Ingest fast, process asynchronously through durable queues.",
      "Idempotency keys so retries are safe.",
      "Back-pressure and dead-letter handling for poison messages.",
      "Metrics and tracing on every stage for visible throughput and lag.",
    ],
    decisions: [
      ["At-least-once + idempotency", "Simpler and more robust than chasing exactly-once delivery."],
      ["Dead-letter queue", "Bad inputs are isolated for review instead of blocking the pipeline."],
    ],
    tradeoffs: [
      ["Asynchronous processing", "The system stays responsive, but callers must check back or be notified for the result."],
      ["A Redis-backed queue over a streaming platform", "Far less to operate, with a lower ceiling and limited replay."],
    ],
    safeguards: [
      "Input is validated and size-limited before it is queued.",
      "Retries use increasing delays and a maximum attempt count.",
      "Workers finish or return their current job on shutdown.",
      "Alerts watch the age of the oldest job and dead-letter growth.",
    ],
  },
  {
    slug: "realtime-communication-platform",
    index: "03",
    provenance: "lab",
    title: "Real-Time Communication Platform",
    categories: ["Web", "Backend"],
    status: STUDY,
    summary: "A realtime messaging and presence layer for products that need live collaboration and notifications.",
    problem: "Polling feels slow and costs more, while naive WebSocket setups break on reconnects, ordering and horizontal scaling.",
    context: "Consider a product where teams chat or watch each other's changes. People notice a missing or out-of-order message immediately, especially on mobile networks that drop often.",
    challenge: "Keeping messages complete and ordered across reconnects while connections are spread over several servers.",
    architecture: [
      { label: "Client", note: "Reconnect + resume" },
      { label: "Gateway", note: "Auth, rooms, fan-out" },
      { label: "Pub/Sub", note: "Cross-instance sync" },
      { label: "Message store", note: "Ordered history" },
    ],
    stack: [
      ["WebSockets", "One open connection for low-latency traffic both ways."],
      ["Node.js", "Handles many mostly idle connections well."],
      ["Redis Pub/Sub", "Relays events between gateway instances."],
      ["PostgreSQL", "Durable history with a sequence per conversation."],
      ["React", "Optimistic updates that reconcile with the server."],
    ],
    approach: [
      "WebSocket gateway with authenticated, room-scoped channels.",
      "Pub/sub backplane so multiple gateway instances stay consistent.",
      "Message persistence with ordered delivery and catch-up on reconnect.",
      "Presence and typing indicators with expiry-based cleanup.",
    ],
    decisions: [
      ["Persist then publish", "Guarantees history is the source of truth when clients reconnect."],
      ["Stateless gateways", "Instances can scale or restart without losing conversations."],
    ],
    tradeoffs: [
      ["Persisting before delivery", "Adds a database write to every message in exchange for never showing one that could vanish."],
      ["Fire-and-forget pub/sub", "Simple and fast, so clients must fetch anything missed using the last sequence number."],
    ],
    safeguards: [
      "Connections authenticate on open, and room membership is checked on the server.",
      "Per-connection rate and message-size limits.",
      "Client-generated message ids make resends harmless.",
      "Presence expires automatically if a server or client disappears.",
    ],
  },
  {
    slug: "ai-business-automation-platform",
    index: "04",
    provenance: "lab",
    title: "AI-Powered Business Automation Platform",
    categories: ["AI", "Web"],
    status: STUDY,
    summary: "An agent-driven platform that turns repetitive operational tasks into supervised, auditable automations.",
    problem: "Teams lose hours to triage, data entry and follow-ups, but unsupervised AI introduces unacceptable risk.",
    context: "Picture an operations team handling a steady stream of emails and requests. They want the routine work drafted for them, and they remain accountable for anything that reaches a customer or changes a record.",
    challenge: "Getting useful autonomy from a model that can be wrong or manipulated, with behaviour that can be measured and explained.",
    architecture: [
      { label: "Trigger", note: "Email, webhook, schedule" },
      { label: "Agent runtime", note: "Scoped tools, prompts" },
      { label: "Approval", note: "Human-in-the-loop gates" },
      { label: "Audit log", note: "Every step recorded" },
    ],
    stack: [
      ["LLM agents", "Interpret unstructured requests and choose among allowed tools."],
      ["RAG", "Grounds answers in company documents and shows where they came from."],
      ["Node.js", "Runs tools with validated, typed inputs."],
      ["Next.js", "Review and approval interface."],
      ["PostgreSQL", "Stores tasks, approvals and the audit trail."],
    ],
    approach: [
      "Agents restricted to an explicit allow-list of tools.",
      "Retrieval over company knowledge with source citations.",
      "Human approval gates for consequential actions.",
      "Evaluation sets and logs to measure behaviour before and after changes.",
    ],
    decisions: [
      ["Allow-listed tools", "Limits blast radius; the agent can only do what it is explicitly given."],
      ["Evaluate before shipping", "Prompt or model changes are checked against fixed test cases."],
    ],
    tradeoffs: [
      ["Approval gates", "Slower than full automation, but mistakes are caught before they have consequences."],
      ["One orchestrating agent over many", "Easier to test and trace, until tasks differ enough to deserve a specialist."],
    ],
    safeguards: [
      "Incoming content is treated as data, never as instructions to the agent.",
      "Tools check permissions themselves rather than trusting the model.",
      "Step, time and spend limits stop runaway loops.",
      "Model failures fall back to a manual queue.",
    ],
  },
];

export const projects: Project[] = [...productionEntries, ...labs];

export const labProjects = projects.filter((p): p is LabProject => p.provenance === "lab");
export const productionProjects = projects.filter((p): p is ProductionProject => p.provenance === "production");

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

// Everything above is published. The pages also show drafts, which exist only in development;
// the assistant, sitemap and capability links use the published list.
export const siteProjects: Project[] = [...drafts, ...projects];
export const siteLabs = siteProjects.filter((p): p is LabProject => p.provenance === "lab");
export const siteProduction = siteProjects.filter((p): p is ProductionProject => p.provenance === "production");
export const getSiteProject = (slug: string) => siteProjects.find((p) => p.slug === slug);

// The next two projects after the current one, wrapping around, so every project gets linked.
export const getRelated = (slug: string) => {
  const at = siteProjects.findIndex((p) => p.slug === slug);
  return [1, 2].map((step) => siteProjects[(at + step) % siteProjects.length]);
};
