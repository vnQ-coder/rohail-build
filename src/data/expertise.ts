import type { Expertise } from "@/types/content";

// Organised by engineering capability. TODO(owner): confirm every capability before the assistant cites it.
export const expertise: Expertise[] = [
  {
    id: "ai",
    title: "AI & Agentic Systems",
    value: "Automate judgment-heavy work such as support, research and triage with AI features that are scoped, tested and auditable.",
    capabilities: ["LLM application architecture", "Tool calling and agentic workflows", "Retrieval-augmented generation", "Evaluation, guardrails and human approval"],
    scope: "Use-case definition, prototype, evaluation, production integration, monitoring.",
    studies: ["ai-business-automation-platform"],
  },
  {
    id: "architecture",
    title: "System Architecture",
    value: "Decide how the parts fit before they are expensive to change, with trade-offs written down.",
    capabilities: ["Domain modelling", "Distributed systems fundamentals", "Multi-tenant design", "Technical decision records"],
    scope: "Architecture review, system design, risk analysis, migration paths.",
    studies: ["multi-workspace-order-platform", "realtime-communication-platform"],
  },
  {
    id: "backend",
    title: "Backend Engineering",
    value: "Services that stay correct under load, change and failure.",
    capabilities: ["Services in Node.js, Go, Java, Rust and Elixir", "Background jobs and queues", "Idempotency and retries", "Realtime messaging"],
    scope: "Service design, implementation, testing, hardening.",
    studies: ["high-volume-processing-system", "realtime-communication-platform"],
  },
  {
    id: "data",
    title: "Databases & Data Engineering",
    value: "Data that stays accurate and queries that stay fast as the business grows.",
    capabilities: ["PostgreSQL schema design", "Query and index tuning", "Caching with Redis", "Batch processing"],
    scope: "Data modelling, migrations, measurement and targeted optimisation.",
    studies: ["multi-workspace-order-platform", "high-volume-processing-system"],
  },
  {
    id: "api",
    title: "API & Integration Engineering",
    value: "Connect the tools a business already uses without fragile manual handoffs.",
    capabilities: ["API design and validation", "Event and webhook pipelines", "Third-party integrations", "Audit trails"],
    scope: "Process mapping, interface design, build, alerting.",
    studies: ["high-volume-processing-system", "ai-business-automation-platform"],
  },
  {
    id: "frontend",
    title: "Web, Mobile & Desktop",
    value: "Fast, accessible, maintainable interfaces for complex workflows, on the web, on phones and on the desktop.",
    capabilities: ["Next.js and React", "Mobile apps with Kotlin and Swift", "Desktop apps with Electron and Tauri (Rust)", "Cross-platform mobile app architecture", "Design systems", "Accessibility and performance"],
    scope: "Interface structure, component architecture, implementation, performance tuning.",
    studies: ["multi-workspace-order-platform"],
  },
  {
    id: "cloud",
    title: "Cloud & DevOps",
    value: "Repeatable deployments and visibility, so releases are routine rather than risky.",
    capabilities: ["Docker and containers", "CI/CD pipelines", "Cloud-native deployment", "Logs, metrics and tracing"],
    scope: "Environment setup, delivery pipelines, observability.",
    studies: ["high-volume-processing-system"],
  },
  {
    id: "reliability",
    title: "Reliability, Performance & Scalability",
    value: "Find bottlenecks and failure modes before customers do.",
    capabilities: ["Failure-mode design", "Profiling and load testing", "Horizontal scaling", "Security review"],
    scope: "Measurement, diagnosis, optimisation, regression guards.",
    studies: ["high-volume-processing-system", "realtime-communication-platform"],
  },
];
