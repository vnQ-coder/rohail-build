// Pure helpers for the assistant interface.
import type { UIMessage } from "ai";
import { LIMITS } from "../ai/limits.ts";
import type { BriefOutput, Card, ProposalOutput } from "./types.ts";

const STREAM_ERROR = "The assistant could not complete that reply. Please try again.";

export const textOf = (m: UIMessage) => m.parts.flatMap((p) => (p.type === "text" ? [p.text] : [])).join("\n\n").trim();

type Wire = { role: UIMessage["role"]; parts: { type: "text"; text: string }[] };

/**
 * Only text goes back to the server: it discards everything else, and cards would not fit in the
 * body limit. Keeps the newest messages within the server's budgets.
 */
export function toWire(messages: UIMessage[], maxBytes = LIMITS.bodyBytes - 2_048): Wire[] {
  const kept: Wire[] = [];
  const encoder = new TextEncoder();
  let chars = 0;
  let bytes = 0;
  for (let i = messages.length - 1; i >= 0 && kept.length < LIMITS.historyMessages; i--) {
    const m = messages[i];
    const limit = m.role === "user" ? LIMITS.userMessageChars : LIMITS.assistantMessageChars;
    const text = textOf(m).slice(0, limit);
    if (!text) continue;
    const wire: Wire = { role: m.role, parts: [{ type: "text", text }] };
    chars += text.length;
    bytes += encoder.encode(JSON.stringify(wire)).length + 1;
    if (kept.length && (chars > LIMITS.historyChars || bytes > maxBytes)) break;
    kept.unshift(wire);
  }
  return kept;
}

/** Turns a failure into words for the visitor. Only our own messages are ever shown. */
export function errorText(error: Error): string {
  if (error.message === STREAM_ERROR) return STREAM_ERROR;
  try {
    const { message } = JSON.parse(error.message) as { message?: unknown };
    if (typeof message === "string" && message !== "Not found.") return message;
    return "The assistant is temporarily unavailable.";
  } catch {
    return "Could not reach the assistant. Check your connection and try again.";
  }
}

const CARD_TOOLS = ["findProjects", "proposeArchitecture", "createDiscoveryBrief", "prepareInquiry"];

export const ACTIVITY: Record<string, [doing: string, done: string]> = {
  searchKnowledge: ["Searching portfolio knowledge", "Searched portfolio knowledge"],
  findProjects: ["Reviewing relevant projects", "Reviewed relevant projects"],
  proposeArchitecture: ["Preparing an architecture proposal", "Prepared an architecture proposal"],
  createDiscoveryBrief: ["Preparing a project discovery brief", "Prepared a project discovery brief"],
  prepareInquiry: ["Preparing an inquiry draft", "Prepared an inquiry draft"],
};

export type Step = { id: string; label: string; state: "running" | "done" | "failed" };

export type Block = { kind: "text"; id: string; text: string } | { kind: "step"; step: Step } | { kind: "card"; id: string; card: Card };

/** What to draw for a reply, in the order the events arrived. */
export function blocksOf(message: UIMessage): Block[] {
  return message.parts.flatMap((part, i): Block[] => {
    if (part.type === "text") return part.text ? [{ kind: "text", id: `${i}`, text: part.text }] : [];
    if (!part.type.startsWith("tool-")) return [];
    const tool = part.type.slice(5);
    const labels = ACTIVITY[tool];
    if (!labels) return [];
    const p = part as { toolCallId: string; state: string; output?: unknown };
    const output = p.output as { error?: unknown } | undefined;
    const failed = p.state === "output-error" || p.state === "output-denied" || Boolean(output?.error);
    const done = p.state === "output-available" && !failed;
    const step: Step = {
      id: p.toolCallId,
      state: failed ? "failed" : done ? "done" : "running",
      label: failed ? `${labels[0]}: not completed` : labels[done ? 1 : 0],
    };
    const blocks: Block[] = [{ kind: "step", step }];
    if (done && output && CARD_TOOLS.includes(tool)) blocks.push({ kind: "card", id: p.toolCallId, card: { tool, data: output } as Card });
    return blocks;
  });
}

export type Link = { url: string; title: string };

/** Only paths on this site are ever linked. */
export const isLocalPath = (url: string) => /^\/(?![/\\])/.test(url);

export const sourcesOf = (message: UIMessage): Link[] =>
  message.parts.flatMap((p) => (p.type === "source-url" && isLocalPath(p.url) ? [{ url: p.url, title: p.title ?? p.url }] : []));

const section = (title: string, items: string[]) => (items.length ? `${title}:\n${items.map((i) => `- ${i}`).join("\n")}` : "");
const join = (parts: string[]) => parts.filter(Boolean).join("\n\n");

export const proposalText = (p: ProposalOutput) =>
  join([
    `${p.title} (hypothetical proposal)`,
    p.notice,
    section("Requirements", p.requirements),
    section("Assumptions", p.assumptions),
    section("Components", p.components.map((c) => `${c.name}: ${c.responsibility}`)),
    section("Technology choices", p.technologyChoices.map((c) => `${c.choice}: ${c.reason}`)),
    section("Trade-offs", p.tradeoffs),
    section("Risks", p.risks),
    section("Scalability", p.scalability),
    section("Security", p.security),
    section("Open questions", p.openQuestions),
  ]);

export const BRIEF_FIELDS: [keyof BriefOutput, string][] = [
  ["projectOverview", "Project overview"],
  ["businessProblem", "Business problem"],
  ["businessObjectives", "Business objectives"],
  ["targetUsers", "Target users"],
  ["platforms", "Platforms"],
  ["functionalRequirements", "Functional requirements"],
  ["integrations", "Integrations"],
  ["aiRequirements", "AI requirements"],
  ["expectedScale", "Expected scale"],
  ["securityRequirements", "Security requirements"],
  ["technicalConstraints", "Technical constraints"],
  ["timelineExpectations", "Timeline expectations"],
  ["existingSystems", "Existing systems"],
  ["technicalDirection", "Proposed technical direction"],
  ["highLevelArchitecture", "High-level architecture"],
  ["engineeringChallenges", "Engineering challenges"],
  ["risks", "Potential risks"],
  ["questionsToClarify", "Questions to clarify"],
  ["suggestedNextSteps", "Suggested next steps"],
];

export const briefText = (b: BriefOutput) =>
  join([
    "Preliminary discovery brief",
    b.notice,
    ...BRIEF_FIELDS.map(([key, title]) => {
      const value = b[key];
      return Array.isArray(value) ? section(title, value) : `${title}: ${value}`;
    }),
  ]);

function cardText(card: Card): string {
  switch (card.tool) {
    case "findProjects":
      return section("Projects", card.data.matches.map((m) => `${m.title} (${m.label}) ${m.url}`));
    case "proposeArchitecture":
      return proposalText(card.data);
    case "createDiscoveryBrief":
      return briefText(card.data);
    case "prepareInquiry":
      return `Inquiry draft (not sent)\n${card.data.draft.projectType}\n\n${card.data.draft.message}`;
  }
}

/** The whole reply as plain text, for the copy button. */
export const copyText = (message: UIMessage) =>
  join(blocksOf(message).map((b) => (b.kind === "text" ? b.text : b.kind === "card" ? cardText(b.card) : "")));
