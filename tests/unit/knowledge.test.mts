import { test } from "node:test";
import assert from "node:assert/strict";
import { documents, projectDocuments } from "../../src/lib/ai/knowledge/documents.ts";
import { knowledge } from "../../src/lib/ai/knowledge/index.ts";
import { tokenize } from "../../src/lib/ai/knowledge/search.ts";
import { categoriesIn, projects } from "../../src/data/projects.ts";
import type { ProductionProject } from "../../src/types/content.ts";

// A made-up entry for these tests only. It must never be added to src/data.
const fixture: ProductionProject = {
  provenance: "production", slug: "test-only-entry", index: "99", title: "Test-only entry",
  categories: ["Mobile", "Desktop"], status: "In development", engagement: "Own product", year: "2000",
  summary: "Summary.", problem: "Problem.", contribution: "Role.", delivered: ["Delivered item"], stack: [["Tool", "Reason"]],
};

test("a real product with only the basics: no empty headings, labelled production", () => {
  const own = projectDocuments(fixture);
  assert.equal(own.length, 2);
  const text = own.map((d) => d.text).join("\n");
  assert.match(text, /Production work \(Own product, 2000\)\. Role: Role\./);
  assert.match(text, /Categories: Mobile, Desktop/);
  assert.match(text, /Delivered:\n- Delivered item/);
  assert.doesNotMatch(text, /undefined|Context:|Challenge:|Decisions:|Results:|not delivered client work/);
});

test("categories: only those in use are offered, in display order", () => {
  assert.deepEqual(categoriesIn([]), []);
  assert.deepEqual(categoriesIn([fixture]), ["Mobile", "Desktop"]);
});

const ask = (question: string, previousQuestion?: string) => knowledge.search({ question, previousQuestion });
const urls = async (question: string) => (await ask(question)).sources.map((s) => s.url);

test("documents: unique ids, local pages, every project covered and labelled", () => {
  assert.equal(new Set(documents.map((d) => d.id)).size, documents.length);
  for (const d of documents) assert.match(d.url, /^\/(?!\/)/, d.id);
  for (const p of projects) {
    const own = documents.filter((d) => d.url === `/work/${p.slug}`);
    assert.ok(own.length === 3 || (p.provenance === "production" && own.length === 2), p.slug);
    for (const d of own) {
      assert.equal(d.provenance, p.provenance === "lab" ? "concept" : "production");
      if (p.provenance === "lab") assert.match(d.text, /not delivered client work/);
    }
  }
});

test("tokenize: common spellings agree", () => {
  assert.deepEqual(tokenize("multi-tenancy Node.js CI/CD real-time databases"), ["tenant", "nodejs", "cicd", "realtime", "database"]);
});

test("search: project questions find the matching study", async () => {
  assert.ok((await urls("Which project demonstrates backend scalability?")).includes("/work/high-volume-processing-system"));
  assert.ok((await urls("Which project demonstrates RAG?")).includes("/work/ai-business-automation-platform"));
  assert.ok((await urls("How would you architect a multi-tenant ecommerce platform?")).includes("/work/multi-workspace-order-platform"));
  assert.ok((await urls("Anything with websockets or chat?")).includes("/work/realtime-communication-platform"));
});

test("search: price questions reach the contact page", async () => {
  assert.ok((await urls("How much will it cost?")).includes("/contact"));
});

test("search: broad questions get the overview", async () => {
  const r = await ask("What kind of systems does Rohail build?");
  assert.equal(r.evidence, "overview");
  assert.deepEqual(r.sources.map((s) => s.url), ["/about", "/work"]);
});

test("search: unknown and unsupported questions return no evidence and no sources", async () => {
  for (const q of [
    "Does he have experience with Haskell?",
    "Has Rohail worked at Google?",
    "Does he speak French?",
    "Give me a chicken biryani recipe",
    "What's the weather in Lahore today?",
    "Hello there",
  ]) {
    const r = await ask(q);
    assert.equal(r.evidence, "none", `${q} -> ${r.passages.map((p) => p.id)}`);
    assert.deepEqual(r.sources, []);
  }
});

test("search: a follow-up borrows the previous subject, a new topic does not", async () => {
  assert.equal((await ask("Tell me more about that", "Which project demonstrates RAG?")).evidence, "matched");
  assert.equal((await ask("What about Haskell?", "Which project demonstrates RAG?")).evidence, "none");
});

test("search: documented real work is found and labelled as production", async () => {
  const nest = await ask("Does he have experience with NestJS?");
  assert.equal(nest.evidence, "matched");
  assert.ok(nest.passages.some((p) => p.provenance === "production"));
  assert.ok((await ask("What is his university degree?")).passages.some((p) => p.id === "experience"));
});

test("search: results are bounded and deterministic", async () => {
  const q = "ai backend data api frontend cloud security architecture queue database realtime";
  const a = await ask(q);
  assert.ok(a.passages.length <= 5 && a.sources.length <= 4);
  assert.ok(a.passages.reduce((n, p) => n + p.text.length, 0) <= 6_000);
  assert.deepEqual(a, await ask(q));
});

// The published list feeds the assistant and the sitemap, so a draft must never be in it.
test("drafts are never published to the assistant", async () => {
  const { projects } = await import("../../src/data/projects.ts");
  assert.ok(projects.every((p) => !("draft" in p)));
});
