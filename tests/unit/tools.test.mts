import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "../../src/lib/contact-validation.ts";
import { parseDraft } from "../../src/lib/inquiry-draft.ts";
import { LIMITS } from "../../src/lib/ai/config.ts";
import { knowledge } from "../../src/lib/ai/knowledge/index.ts";
import { briefSchema, createDiscoveryBrief, NOT_DISCUSSED } from "../../src/lib/ai/tools/discovery-brief.ts";
import { matchProjects } from "../../src/lib/ai/tools/find-projects.ts";
import { createToolbox, TOOL_LIMIT_MESSAGE } from "../../src/lib/ai/tools/index.ts";
import { inquirySchema } from "../../src/lib/ai/tools/prepare-inquiry.ts";
import { proposalSchema, proposeArchitecture } from "../../src/lib/ai/tools/propose-architecture.ts";
import { projects } from "../../src/data/projects.ts";

const options = { toolCallId: "t", messages: [], context: {} };
const run = async (t: { execute?: (...a: never[]) => unknown }, input: unknown) => (await (t.execute as (i: unknown, o: unknown) => unknown)(input, options)) as Record<string, unknown>;

const proposal = {
  title: "Job processing", requirements: ["Bursts of imports"], assumptions: ["One region"],
  components: [{ name: "API", responsibility: "Accepts work" }, { name: "Worker", responsibility: "Processes it" }],
  technologyChoices: [{ choice: "PostgreSQL", reason: "Unique constraints" }],
  tradeoffs: ["Eventual results"], risks: ["Backlog"], scalability: ["Add workers"], security: ["Authenticate callers"], openQuestions: [],
};
const brief = {
  projectOverview: "Clinic booking tool", businessProblem: "Missed appointments", businessObjectives: ["Fewer no-shows"],
  functionalRequirements: ["Reminders"], technicalDirection: "A web app with scheduled jobs", highLevelArchitecture: ["Web app", "Scheduler"],
  engineeringChallenges: ["Time zones"], risks: ["Message delivery"], questionsToClarify: ["How many clinics?"], suggestedNextSteps: ["Discovery call"],
};

test("toolbox: exactly the five approved tools", () => {
  assert.deepEqual(Object.keys(createToolbox(knowledge).tools).sort(), ["createDiscoveryBrief", "findProjects", "prepareInquiry", "proposeArchitecture", "searchKnowledge"]);
});

test("findProjects: returns only real pages and admits when nothing matches", async () => {
  const real = new Set(projects.map((p) => `/work/${p.slug}`));
  const scale = await matchProjects({ query: "Which project demonstrates backend scalability?" });
  assert.ok(scale.matches.some((m) => m.url === "/work/high-volume-processing-system"));
  const rag = await matchProjects({ query: "RAG" });
  const study = rag.matches.find((m) => m.url === "/work/ai-business-automation-platform");
  assert.match(study!.label, /not delivered client work/);
  const everything = await matchProjects({ query: "show me your projects" });
  assert.equal(everything.matches.length, 4);
  for (const m of everything.matches) assert.ok(real.has(m.url));
  assert.ok((await matchProjects({ category: "AI" })).matches.every((m) => real.has(m.url)));
  assert.deepEqual((await matchProjects({ category: "Mobile" })).matches, []);
  const none = await matchProjects({ query: "Salesforce migration" });
  assert.equal(none.matches.length, 0);
  assert.match(none.note!, /Do not suggest/);
});

test("proposal: labelled hypothetical and requires its sections", async () => {
  const out = await run(proposeArchitecture, proposalSchema.parse(proposal));
  assert.match(String(out.notice), /Hypothetical/);
  assert.equal(proposalSchema.safeParse({ ...proposal, security: [] }).success, false);
  assert.equal(proposalSchema.safeParse({ ...proposal, assumptions: undefined }).success, false);
});

test("brief: unknowns are marked, no price or date field survives", async () => {
  const parsed = briefSchema.parse({ ...brief, price: "$4,000", deliveryDate: "March" });
  assert.equal(parsed.targetUsers, NOT_DISCUSSED);
  assert.ok(!("price" in parsed) && !("deliveryDate" in parsed));
  const out = await run(createDiscoveryBrief, parsed);
  assert.match(String(out.notice), /not a quote/);
  assert.equal(out.contact, "/contact");
  assert.equal(briefSchema.safeParse({ ...brief, functionalRequirements: [] }).success, false);
});

test("inquiry: a draft cannot carry identity, and completed by the visitor it passes the form", () => {
  const draft = inquirySchema.parse({ projectType: "Web platform", message: "We need a booking platform for a small group of clinics.", name: "x", email: "x@y.zz" });
  assert.ok(!("name" in draft) && !("email" in draft));
  assert.equal(inquirySchema.safeParse({ projectType: "Spaceship", message: draft.message }).success, false);
  assert.equal(inquirySchema.safeParse({ projectType: "Web platform", message: "too short" }).success, false);
  assert.ok(validate({ ...draft, name: "Visitor", email: "visitor@example.com", budget: "Not sure yet", timeline: "Flexible" }).ok);
  assert.deepEqual(parseDraft(JSON.stringify({ ...draft, budget: "free", extra: 1 })), { ...draft, company: undefined, budget: undefined, timeline: undefined });
  assert.equal(parseDraft("{"), null);
  assert.equal(parseDraft(JSON.stringify({ message: "no type" })), null);
});

test("toolbox: executions are capped per request and lookups become sources", async () => {
  const box = createToolbox(knowledge);
  await run(box.tools.searchKnowledge, { query: "approval gates for agent tools" });
  assert.ok(box.sources.some((s) => s.url === "/work/ai-business-automation-platform"));
  for (let i = 1; i < LIMITS.toolCalls; i++) await run(box.tools.findProjects, {});
  assert.deepEqual(await run(box.tools.findProjects, {}), { error: TOOL_LIMIT_MESSAGE });
  assert.equal(box.called.length, LIMITS.toolCalls);
});
