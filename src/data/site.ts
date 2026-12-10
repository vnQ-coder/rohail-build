import type { EcosystemLayer, ExperienceEntry, SiteConfig, Step } from "@/types/content";

// Canonical origin. The Vercel variables are set at build time, so Preview and Production never
// fall back to localhost. NEXT_PUBLIC_SITE_URL (a custom domain) wins when set.
const vercelHost = process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_URL : process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site: SiteConfig = {
  name: "Rohail Butt",
  brand: "ROHAIL.BUILD",
  identity: "Rohail — Engineering Intelligence",
  title: "Full-Stack Product Engineer | AI Solutions Architect",
  coreMessage: "Complex problems. Engineered solutions.",
  statement: "I engineer complete digital ecosystems.",
  description:
    "Full-stack product engineer and AI solutions architect. Product interfaces, backend architecture, data, cloud delivery and AI features, designed as one system.",
  url: process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
  // Profile URLs as given in the owner's résumé.
  social: {
    github: "https://github.com/vnQ-coder",
    linkedin: "https://www.linkedin.com/in/rohailbutt29",
  },
  nav: [
    { href: "/work", label: "Work" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
};

// From the owner's LinkedIn profile and résumé (2026-12-06). The résumé lists ShuttlePro and
// Kinectro as overlapping engagements. TODO(owner): confirm the dates marked in OWNER_INPUT.md.
export const experience: ExperienceEntry[] = [
  { role: "Senior Full-Stack Engineer", organisation: "Codeupscale", period: "Nov 2025 – present", summary: "Senior solution architect across five client and internal SaaS products in fintech, e-commerce, logistics and B2B tooling. Built an AI sprint-ticket agent and an employee monitoring suite solo, and architected three client products." },
  { role: "Senior Software Engineer, then Team Lead", organisation: "ShuttlePro", period: "May 2021 – Oct 2025", summary: "Architected the event-driven platform that keeps inventory in sync for more than 10,000 merchant accounts across Shopify, WooCommerce and social commerce. Promoted to team lead in 2021, the year I joined, and led five engineers across three product squads." },
  { role: "Senior Software Engineer (consulting)", organisation: "Kinectro", period: "May 2021 – Dec 2023", summary: "Fintech and Web3 consultancy, alongside the ShuttlePro role. Sole backend engineer and architect for Nebula Payments, and built the Amotius DeFi platform and the @Pay crypto buy-now-pay-later plugin." },
  { role: "Software Engineer", organisation: "CQ Technologies", period: "Oct 2020 – Apr 2021", summary: "First engineering role: full-stack client projects in React, Node.js and MongoDB in Agile sprints, including a React component library reused across four client projects." },
];

export const education = [
  { title: "BS in Computer Science", place: "Virtual University of Pakistan", period: "2014 – 2019" },
  { title: "Full Stack Web Development, professional certificate", place: "PNY Trainings, Lahore", period: "2019" },
];

export const recognition = ["Employee of the Month and of the Quarter, 2025 (ShuttlePro)."];

// The languages and desktop tools were supplied by the owner (2026-12-05).
// TODO(owner): confirm the remaining entries.
export const ticker = [
  "NestJS", "TypeScript", "Next.js", "React", "Node.js", "Go", "Java", "Rust", "Elixir", "Kotlin", "Swift", "Electron", "Tauri",
  "PostgreSQL", "MongoDB", "Redis", "AWS", "Kubernetes", "Terraform", "Docker", "LLM Agents", "RAG", "Workflow Automation", "WebSockets", "Queues", "CI/CD",
  "Observability", "Cloud-native",
];

export const engagementRange = "$3k–$10k+";

export const principles: Step[] = [
  { n: "01", t: "Own the whole system", d: "Product thinking, interface, API, data, infrastructure. Decisions are made with the full picture, not one layer of it." },
  { n: "02", t: "Boring where it counts", d: "Proven foundations for the parts that must not fail. Novel techniques only where they earn their complexity." },
  { n: "03", t: "Reliability is a feature", d: "Idempotent jobs, observable systems, safe deploys and clear failure modes are designed in from the first sprint." },
  { n: "04", t: "AI with guardrails", d: "Agents are scoped, evaluated and auditable. Automation should remove work, not introduce unpredictable risk." },
];

export const engagementSteps: Step[] = [
  { n: "01", t: "Discovery", d: "A focused call and written brief to define the problem, users, constraints and what success looks like." },
  { n: "02", t: "Architecture", d: "System design, scope, risks and a phased plan with clear deliverables before significant build begins." },
  { n: "03", t: "Build", d: "Iterative delivery in short cycles with working software, regular demos and transparent progress." },
  { n: "04", t: "Harden", d: "Testing, performance, security review, observability and documentation ahead of launch." },
  { n: "05", t: "Launch & evolve", d: "Production release, handover or ongoing support as the product grows." },
];

export const ecosystem: EcosystemLayer[] = [
  { layer: "Experience", items: ["Web apps", "Mobile apps", "Desktop apps", "Design systems", "Realtime UI"] },
  { layer: "Languages & runtimes", items: ["Node.js", "Go", "Java", "Rust", "Elixir", "Kotlin", "Swift"] },
  { layer: "Desktop", items: ["Electron", "Tauri (Rust)"] },
  { layer: "Intelligence", items: ["LLM agents", "RAG pipelines", "Evaluation", "Tool use"] },
  { layer: "Services", items: ["REST APIs", "Queues & workers", "Event-driven", "Multi-tenancy"] },
  { layer: "Data", items: ["PostgreSQL", "Redis", "Data modelling", "Caching"] },
  { layer: "Platform", items: ["Docker", "CI/CD", "Cloud-native infrastructure", "Observability"] },
];

export const aboutFacts = [
  "Full-stack product engineering, from interface to infrastructure.",
  "Backend architecture, distributed systems fundamentals and database design.",
  "AI engineering and workflow automation for real business processes.",
  "Product thinking: technical decisions tied to what the business needs.",
];
