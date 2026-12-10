import { test } from "node:test";
import assert from "node:assert/strict";
import { chatStore } from "../../src/lib/ai/chat-store.ts";
import { documents } from "../../src/lib/ai/knowledge/documents.ts";
import { knowledge } from "../../src/lib/ai/knowledge/index.ts";
import { vectorStore, type Embedder } from "../../src/lib/ai/knowledge/vector.ts";
import { openDb } from "../../src/lib/db/client.ts";

// A real embedded PostgreSQL with pgvector, kept in memory.
const db = await openDb({ localDir: "memory://" });
test.after(() => db.close());

test("storage: messages are saved in order and old ones are removed", async () => {
  await db.query("INSERT INTO chat_messages (conversation_id, role, content, route, created_at) VALUES ('old-conversation', 'user', 'old', 'model', now() - interval '200 days')");
  const store = chatStore(async () => db, 90);
  await store.save({ conversationId: "conversation-1", role: "user", content: "How much? '; DROP TABLE chat_messages; --", route: "price" });
  await store.save({ conversationId: "conversation-1", role: "assistant", content: "Reply", route: "price", inputTokens: 3 });
  const rows = await db.query<{ role: string; content: string }>("SELECT role, content FROM chat_messages ORDER BY id");
  assert.deepEqual(rows.map((r) => r.role), ["user", "assistant"]);
  assert.match(rows[0].content, /DROP TABLE/);
});

// A stand-in embedding: one dimension per topic, so "closeness" is predictable.
const TOPICS = [/booking|appointment|clinic/i, /queue|burst|ingest/i, /realtime|messag/i];
let calls = 0;
const embedder: Embedder = {
  model: "stand-in",
  embed: async (texts) => {
    calls += texts.length;
    return texts.map((t) => [...TOPICS.map((p) => (p.test(t) ? 1 : 0)), 0.01]);
  },
};

test("retrieval: documents are embedded once, found by meaning, and keyword search covers failures", async () => {
  const store = vectorStore({ db: async () => db, embedder, keyword: knowledge, documents });
  assert.equal(await store.sync(), documents.length);
  const again = vectorStore({ db: async () => db, embedder, keyword: knowledge, documents });
  assert.equal(await again.sync(), 0);
  const found = await again.search({ question: "burst ingest handling" });
  assert.equal(found.evidence, "matched");
  assert.ok(found.passages.some((p) => p.url === "/work/high-volume-processing-system"));
  assert.ok(calls > documents.length);

  const broken = vectorStore({ db: async () => db, embedder: { model: "down", embed: async () => Promise.reject(new Error("down")) }, keyword: knowledge, documents });
  assert.deepEqual(await broken.search({ question: "realtime messaging" }), await knowledge.search({ question: "realtime messaging" }));
});
