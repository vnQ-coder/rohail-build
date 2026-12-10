// Retrieval by meaning. Each approved document is embedded once and kept in pgvector; a question is
// embedded and compared with them, then merged with the keyword ranking. If the embedding service or
// the database fails, the keyword result is used on its own.
import { createHash } from "node:crypto";
import type { Db } from "../../db/client.ts";
import type { KnowledgeDocument, KnowledgeStore, Query, Retrieval } from "./types.ts";

export type Embedder = { model: string; embed(texts: string[]): Promise<number[][]> };

type Options = { db: () => Promise<Db>; embedder: Embedder; keyword: KnowledgeStore; documents: KnowledgeDocument[]; log?: (event: string, data: Record<string, string>) => void };

const MAX_PASSAGES = 5;
const MAX_CHARS = 6_000;
const MAX_SOURCES = 4;
/** Cosine similarity below this is treated as unrelated. On live checks relevant passages scored 0.23 or more, unrelated ones 0.11 or less. */
export const MIN_SIMILARITY = 0.2;
const RANK_OFFSET = 60;

const content = (d: KnowledgeDocument) => `${d.title}\n${d.tags.join(", ")}\n${d.text}`;
const literal = (v: number[]) => `[${v.join(",")}]`;

export function vectorStore({ db, embedder, keyword, documents, log }: Options): KnowledgeStore & { sync(): Promise<number> } {
  const byId = new Map(documents.map((d) => [d.id, d]));
  const hash = (d: KnowledgeDocument) => createHash("sha256").update(`${embedder.model}\n${content(d)}`).digest("hex");

  /** Embeds new or edited documents and removes ones that no longer exist. */
  async function update(): Promise<number> {
    const client = await db();
    const stored = new Map((await client.query<{ id: string; hash: string }>("SELECT id, hash FROM knowledge_vectors")).map((r) => [r.id, r.hash]));
    const stale = documents.filter((d) => stored.get(d.id) !== hash(d));
    if (stale.length) {
      const vectors = await embedder.embed(stale.map(content));
      for (const [i, d] of stale.entries()) {
        await client.query(
          "INSERT INTO knowledge_vectors (id, hash, embedding) VALUES ($1, $2, $3::vector) ON CONFLICT (id) DO UPDATE SET hash = EXCLUDED.hash, embedding = EXCLUDED.embedding",
          [d.id, hash(d), literal(vectors[i])],
        );
      }
    }
    for (const id of stored.keys()) if (!byId.has(id)) await client.query("DELETE FROM knowledge_vectors WHERE id = $1", [id]);
    return stale.length;
  }

  let synced: Promise<number> | undefined;
  const sync = () =>
    (synced ??= update().catch((error) => {
      synced = undefined;
      throw error;
    }));

  async function nearest(question: string): Promise<KnowledgeDocument[]> {
    await sync();
    const [vector] = await embedder.embed([question]);
    const rows = await (await db()).query<{ id: string; similarity: number }>(
      "SELECT id, 1 - (embedding <=> $1::vector) AS similarity FROM knowledge_vectors ORDER BY embedding <=> $1::vector LIMIT 8",
      [literal(vector)],
    );
    return rows.filter((r) => Number(r.similarity) >= MIN_SIMILARITY).flatMap((r) => byId.get(r.id) ?? []);
  }

  return {
    sync,
    async search(query: Query): Promise<Retrieval> {
      const byWords = await keyword.search(query);
      if (byWords.evidence === "overview") return byWords;
      let byMeaning: KnowledgeDocument[];
      try {
        const short = query.question.split(/\s+/).length <= 6;
        byMeaning = await nearest(short && query.previousQuestion ? `${query.previousQuestion}\n${query.question}` : query.question);
      } catch (error) {
        log?.("assistant.vector_unavailable", { name: error instanceof Error ? error.name : "unknown" });
        return byWords;
      }
      // Reciprocal rank fusion: a document both rankings like comes first.
      const score = new Map<string, number>();
      for (const list of [byMeaning, byWords.passages]) list.forEach((d, i) => score.set(d.id, (score.get(d.id) ?? 0) + 1 / (RANK_OFFSET + i)));
      const passages: KnowledgeDocument[] = [];
      let chars = 0;
      for (const [id] of [...score].sort((a, b) => b[1] - a[1])) {
        const d = byId.get(id)!;
        if (passages.length === MAX_PASSAGES || chars + d.text.length > MAX_CHARS) continue;
        chars += d.text.length;
        passages.push(d);
      }
      const sources = new Map(passages.map((d) => [d.url, { id: d.id, url: d.url, title: d.title.split(":")[0] }]));
      return { evidence: passages.length ? "matched" : "none", passages, sources: [...sources.values()].slice(0, MAX_SOURCES) };
    },
  };
}
