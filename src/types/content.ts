export type Category = "AI" | "Web" | "Mobile" | "Desktop" | "Cloud & DevOps" | "Backend";

export type ArchNode = { label: string; note: string };

/** [heading, explanation] */
export type Note = [string, string];

type ProjectBase = {
  slug: string;
  index: string;
  title: string;
  /** Every kind of work the project involved; the first is the main one. */
  categories: [Category, ...Category[]];
  status: string;
  summary: string;
  problem: string;
  /** [technology, why it is chosen] */
  stack: Note[];
};

type CaseDetail = {
  /** Who has the problem and why it matters, in plain language. */
  context: string;
  /** What makes it technically hard. */
  challenge: string;
  architecture: ArchNode[];
  approach: string[];
  /** [decision, rationale] */
  decisions: Note[];
  /** [choice made, what it costs] */
  tradeoffs: Note[];
  /** Security and reliability measures. */
  safeguards: string[];
};

/** Independent studies and experiments. They are written in full and cannot carry results. */
export type LabProject = ProjectBase & CaseDetail & { provenance: "lab"; contribution?: never; results?: never; lessons?: string[] };

/** Real work the owner can substantiate and is allowed to disclose. Detail sections are optional. */
export type ProductionProject = ProjectBase &
  Partial<CaseDetail> & {
    provenance: "production";
    /** Not cleared for publication: lives in src/data/drafts.ts. */
    draft?: true;
    engagement: "Client work" | "Employer work" | "Own product" | "Experiment";
    year: string;
    /** The owner's role: what they personally designed or built. */
    contribution: string;
    team?: string;
    delivered: string[];
    results?: string[];
    lessons?: string[];
    links?: { label: string; url: `https://${string}` }[];
  };

export type Project = LabProject | ProductionProject;

export type Expertise = {
  id: string;
  title: string;
  value: string;
  capabilities: string[];
  scope: string;
  /** Slugs of projects that show this capability. */
  studies: string[];
};

export type ExperienceEntry = { role: string; organisation: string; period: string; summary: string };

export type SiteConfig = {
  name: string;
  brand: string;
  identity: string;
  title: string;
  coreMessage: string;
  statement: string;
  description: string;
  url: string;
  social: Record<"github" | "linkedin", string>;
  nav: { href: string; label: string }[];
};

export type Step = { n: string; t: string; d: string };

export type EcosystemLayer = { layer: string; items: string[] };
