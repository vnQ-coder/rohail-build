// Knowledge is derived from the same data that renders the site, so the two cannot drift apart.
// Do not add facts here: add them to src/data.
import { expertise } from "../../../data/expertise.ts";
import { aboutFacts, ecosystem, education, engagementRange, engagementSteps, experience, principles, recognition, site, ticker } from "../../../data/site.ts";
import { getProject, productionProjects, projects } from "../../../data/projects.ts";
import type { Project } from "../../../types/content.ts";
import type { KnowledgeDocument } from "./types.ts";

const lines = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const pairs = (items: [string, string][]) => lines(items.map(([a, b]) => `${a}: ${b}`));

export const provenanceLabel = {
  portfolio: "published portfolio statement",
  capability: "listed capability, not proof of delivered work",
  concept: "concept study, not delivered work",
  production: "production work",
} as const;

export const projectLabel = (p: Project) =>
  p.provenance === "lab" ? `${p.status}; an independent study, not delivered client work` : `Production work (${p.engagement}, ${p.year}). Role: ${p.contribution}`;

// A heading appears only when there is something under it.
const part = (heading: string, body: string | undefined) => (body ? `${heading}:\n${body}` : "");
const text = (...parts: string[]) => parts.filter(Boolean).join("\n");

export function projectDocuments(p: Project): KnowledgeDocument[] {
  const base = { url: `/work/${p.slug}`, provenance: p.provenance === "lab" ? ("concept" as const) : ("production" as const) };
  const label = `Project: ${p.title} (${projectLabel(p)}). Categories: ${p.categories.join(", ")}.`;
  const tags = [...p.categories, ...p.stack.map(([name]) => name)];
  const production = p.provenance === "production" ? p : undefined;
  const overview = text(
    label,
    p.summary,
    `Problem: ${p.problem}`,
    p.context ? `Context: ${p.context}` : "",
    p.challenge ? `Challenge: ${p.challenge}` : "",
    production?.team ? `Team: ${production.team}` : "",
    part("Delivered", production && lines(production.delivered)),
    part("Results", production?.results && lines(production.results)),
    part("Lessons", p.lessons && lines(p.lessons)),
  );
  const architecture = text(
    part("Components", p.architecture && lines(p.architecture.map((n) => `${n.label}: ${n.note}`))),
    part("Technology choices", pairs(p.stack)),
    part("Approach", p.approach && lines(p.approach)),
  );
  const decisions = text(
    part("Decisions", p.decisions && pairs(p.decisions)),
    part("Trade-offs", p.tradeoffs && pairs(p.tradeoffs)),
    part("Security and reliability", p.safeguards && lines(p.safeguards)),
  );
  return [
    { ...base, id: `project:${p.slug}:overview`, title: p.title, tags, text: overview },
    { ...base, id: `project:${p.slug}:architecture`, title: `${p.title}: architecture`, tags: [...tags, "architecture", "design", "stack"], text: text(label, architecture) },
    ...(decisions ? [{ ...base, id: `project:${p.slug}:decisions`, title: `${p.title}: decisions and safeguards`, tags: [...tags, "decision", "tradeoff", "security", "reliability"], text: text(label, decisions) }] : []),
  ];
}

export const documents: KnowledgeDocument[] = [
  {
    id: "profile",
    title: `About ${site.name}`,
    url: "/about",
    provenance: "portfolio",
    tags: ["profile", "background", "role", "services"],
    text: `${site.name}. ${site.title}. ${site.identity}. ${site.coreMessage} ${site.statement}\n${site.description}\n${lines(aboutFacts)}`,
  },
  {
    id: "principles",
    title: "Engineering principles",
    url: "/about#philosophy",
    provenance: "portfolio",
    tags: ["philosophy", "principles", "approach", "values"],
    text: pairs(principles.map((p) => [p.t, p.d])),
  },
  ...expertise.map<KnowledgeDocument>((e) => ({
    id: `capability:${e.id}`,
    title: e.title,
    url: "/about#strengths",
    provenance: "capability",
    tags: ["capability", "expertise", ...e.capabilities],
    text: `Listed capability area: ${e.title}. ${e.value}\nIncludes:\n${lines(e.capabilities)}\nTypical scope: ${e.scope}\nStudies that illustrate it: ${e.studies.map((s) => getProject(s)?.title).filter(Boolean).join("; ")}`,
  })),
  {
    id: "technologies",
    title: "Technical ecosystem",
    url: "/#eco-title",
    provenance: "capability",
    tags: ["technology", "technologies", "stack", "tools"],
    text: `Technologies and areas listed on the portfolio: ${ticker.join(", ")}.\n${lines(ecosystem.map((l) => `${l.layer}: ${l.items.join(", ")}`))}`,
  },
  {
    id: "process",
    title: "How an engagement works",
    url: "/#proc-title",
    provenance: "portfolio",
    tags: ["process", "engagement", "discovery", "delivery", "collaboration"],
    text: pairs(engagementSteps.map((s) => [s.t, s.d])),
  },
  {
    id: "contact",
    title: "Contact and engagement range",
    url: "/contact",
    provenance: "portfolio",
    tags: ["contact", "hire", "inquiry", "price", "pricing", "cost", "budget", "rate", "quote"],
    text: `Visitors can send a project inquiry through the contact page. Engagements are generally in the ${engagementRange} range. This is not a quote: price, dates and availability are only settled directly with ${site.name}.`,
  },
  {
    id: "work",
    title: "Work and engineering labs",
    url: "/work",
    provenance: "portfolio",
    tags: ["work", "projects", "labs", "studies", "portfolio"],
    text: `Engineering labs:\n${lines(projects.filter((p) => p.provenance === "lab").map((p) => `${p.title} (${p.status}): ${p.summary}`))}\nProduction projects documented: ${productionProjects.map((p) => `${p.title} (${p.categories.join(", ")})`).join("; ") || "none"}.`,
  },
  ...(experience.length
    ? [
        {
          id: "experience",
          title: "Background",
          url: "/about",
          provenance: "portfolio" as const,
          tags: ["experience", "employment", "career", "role"],
          text: `${lines(experience.map((e) => `${e.role}, ${e.organisation}, ${e.period}: ${e.summary}`))}\nEducation: ${education.map((e) => `${e.title}, ${e.place}, ${e.period}`).join("; ")}.\nRecognition: ${recognition.join(" ")}`,
        },
      ]
    : []),
  ...projects.flatMap(projectDocuments),
];
