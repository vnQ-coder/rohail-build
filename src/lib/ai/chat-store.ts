// Saved conversations. Every accepted visitor message and every reply is one row, kept for the
// retention period stated on /privacy and then deleted.
import type { Db } from "../db/client.ts";

export type ChatRecord = {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  /** "model", "error", "stopped", or the fixed reply's intent. */
  route: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
};

export type ChatStore = { save(record: ChatRecord): Promise<void> };

const PRUNE_EVERY_MS = 3_600_000;

export const prune = (db: Db, days: number) => db.query("DELETE FROM chat_messages WHERE created_at < now() - make_interval(days => $1)", [days]);

export function chatStore(db: () => Promise<Db>, retentionDays: number): ChatStore {
  let pruned = 0;
  return {
    async save(r) {
      const client = await db();
      await client.query(
        "INSERT INTO chat_messages (conversation_id, role, content, route, model, input_tokens, output_tokens, latency_ms) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
        [r.conversationId, r.role, r.content, r.route, r.model ?? null, r.inputTokens ?? null, r.outputTokens ?? null, r.latencyMs ?? null],
      );
      if (Date.now() - pruned > PRUNE_EVERY_MS) {
        pruned = Date.now();
        await prune(client, retentionDays);
      }
    },
  };
}
