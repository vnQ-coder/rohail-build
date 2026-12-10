// Deterministic keyword retrieval. Small, repo-versioned content does not need embeddings.
import type { KnowledgeDocument, KnowledgeStore, Query, Retrieval, Source } from "./types.ts";

const MAX_PASSAGES = 5;
const MAX_CHARS = 6_000;
const MAX_SOURCES = 4;
const MIN_SCORE = 2;

const words = (list: string) => new Set(list.split(" "));

// Words that say nothing about the subject of a question.
const STOP = words(
  "a an and any are as at be been but by can could did do doe does done for from get give had has have he her here him his how i if in into is it its just know known let like make may me mine more most much my need no not of on one or our out over please she should show so some such tell than that the their them then there these they thing this those to too up us use used using very want was way we well were what when where which who whom why will with would you your " +
    "about also rohail butt portfolio project projects work worked works experience experienced build builds built building system systems kind type engineer engineering demonstrate demonstrates skill skills",
);
const ABOUT_OWNER = /\b(rohail|he|his|him|portfolio|projects?|work|built|experience)\b/i;
const WANTS_PROJECT = /\b(projects?|stud(y|ies)|examples?|demonstrates?|shows?)\b/i;
const FOLLOW_UP = /\b(it|that|this|those|them|more|else|why|how so)\b/i;

const PHRASES: [RegExp, string][] = [
  [/\bnode\.js\b/g, "nodejs"],
  [/\bnext\.js\b/g, "nextjs"],
  [/\bci\s*\/\s*cd\b/g, "cicd"],
  [/\bmulti[\s-]?tenan(t|cy)\b/g, "tenant"],
  [/\breal[\s-]time\b/g, "realtime"],
  [/\be[\s-]commerce\b/g, "ecommerce"],
];

const CANONICAL: Record<string, string> = {
  tenancy: "tenant", multitenant: "tenant", multitenancy: "tenant",
  scaling: "scale", scalability: "scale", scalable: "scale", scaled: "scale",
  databases: "database", db: "database",
  agents: "agent", agentic: "agent",
  deployment: "deploy", deployments: "deploy", deploying: "deploy",
  secure: "security", queues: "queue", websocket: "websockets",
  postgres: "postgresql", automate: "automation", automated: "automation",
};

/** Related words, counted at half weight. */
const RELATED: Record<string, string[]> = {
  rag: ["retrieval", "augmented", "generation"],
  llm: ["ai", "agent"],
  ai: ["llm", "agent"],
  chat: ["realtime", "messaging"],
  websockets: ["realtime"],
  ecommerce: ["order"],
  devops: ["docker", "cicd"],
  price: ["engagement", "range"], pricing: ["price", "range"], cost: ["price", "range"], charge: ["price", "range"],
  hire: ["contact", "inquiry"],
};

export function tokenize(text: string): string[] {
  const lower = PHRASES.reduce((t, [from, to]) => t.replace(from, to), text.toLowerCase());
  return (lower.match(/[a-z0-9]+/g) ?? []).map((w) => {
    if (CANONICAL[w]) return CANONICAL[w];
    const single = w.length > 4 && w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("js") ? w.slice(0, -1) : w;
    return CANONICAL[single] ?? single;
  });
}

export const subjectTerms = (text: string) => [...new Set(tokenize(text).filter((w) => w.length > 1 && !STOP.has(w)))].slice(0, 40);

export function createKnowledgeStore(documents: KnowledgeDocument[]): KnowledgeStore {
  const index = documents.map((doc) => ({
    doc,
    head: new Set(tokenize(`${doc.title} ${doc.tags.join(" ")}`)),
    body: new Set(tokenize(doc.text)),
  }));
  const rarity = (term: string) => {
    const found = index.filter((e) => e.head.has(term) || e.body.has(term)).length;
    return found ? Math.log(1 + index.length / found) : 0;
  };

  function rank(question: string): KnowledgeDocument[] {
    const terms = subjectTerms(question);
    if (!terms.length) return [];
    const wantsProject = WANTS_PROJECT.test(question);
    return index
      .map((entry) => {
        let score = 0;
        let matched = 0;
        let inHead = false;
        for (const term of terms) {
          let best = 0;
          for (const [candidate, weight] of [[term, 1], ...(RELATED[term] ?? []).map((r) => [r, 0.5])] as [string, number][]) {
            const field = entry.head.has(candidate) ? 3 : entry.body.has(candidate) ? 1 : 0;
            if (field === 3) inHead = true;
            best = Math.max(best, field * weight * rarity(candidate));
          }
          if (best) matched++;
          score += best;
        }
        // One passing mention among several unrelated words is not evidence.
        const supported = inHead || matched >= 2 || matched / terms.length >= 0.5;
        const isProject = entry.doc.provenance === "concept" || entry.doc.provenance === "production";
        return { doc: entry.doc, score: supported ? score * (wantsProject && isProject ? 1.5 : 1) : 0 };
      })
      .filter((r) => r.score >= MIN_SCORE)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.doc);
  }

  function limit(ranked: KnowledgeDocument[]): KnowledgeDocument[] {
    const kept: KnowledgeDocument[] = [];
    let chars = 0;
    for (const doc of ranked) {
      if (kept.length === MAX_PASSAGES || chars + doc.text.length > MAX_CHARS) continue;
      chars += doc.text.length;
      kept.push(doc);
    }
    return kept;
  }

  function sourcesFor(passages: KnowledgeDocument[]): Source[] {
    const byUrl = new Map<string, Source>();
    for (const d of passages) {
      if (!byUrl.has(d.url)) byUrl.set(d.url, { id: d.id, url: d.url, title: d.title.split(":")[0] });
    }
    return [...byUrl.values()].slice(0, MAX_SOURCES);
  }

  const result = (evidence: Retrieval["evidence"], ranked: KnowledgeDocument[]): Retrieval => {
    const passages = limit(ranked);
    return { evidence: passages.length ? evidence : "none", passages, sources: sourcesFor(passages) };
  };

  return {
    async search({ question, previousQuestion }: Query) {
      if (subjectTerms(question).length) return result("matched", rank(question));
      // "Tell me more about it" has no subject of its own.
      if (previousQuestion && FOLLOW_UP.test(question) && subjectTerms(previousQuestion).length) return result("matched", rank(previousQuestion));
      if (ABOUT_OWNER.test(question)) return result("overview", documents.filter((d) => d.id === "profile" || d.id === "work"));
      return result("none", []);
    },
  };
}
