// Reads saved conversations.   npm run chat:log [-- <how many rows>]
//                              npm run chat:log -- --delete <conversation id>
//                              npm run chat:log -- --prune
// Uses DATABASE_URL when set. Otherwise it reads a copy of the local embedded database, so it is
// safe while the development server is running; changing local data needs the server stopped.
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readConfig } from "../src/lib/ai/config.ts";
import { prune } from "../src/lib/ai/chat-store.ts";
import { openDb } from "../src/lib/db/client.ts";

try {
  process.loadEnvFile(".env.local");
} catch {}

const config = readConfig(process.env);
const [first, second] = process.argv.slice(2);
const changing = first === "--delete" || first === "--prune";

let copy: string | undefined;
let localDir = config.localDbDir;
if (!config.databaseUrl && !changing) {
  copy = await mkdtemp(join(tmpdir(), "chat-log-"));
  await cp(localDir!, copy, { recursive: true }).catch(() => {});
  await rm(join(copy, "postmaster.pid"), { force: true });
  localDir = copy;
}

const db = await openDb({ url: config.databaseUrl, localDir });
try {
  if (first === "--delete") {
    if (!second) throw new Error("Give a conversation id.");
    const rows = await db.query("DELETE FROM chat_messages WHERE conversation_id = $1 RETURNING id", [second]);
    console.log(`Deleted ${rows.length} messages.`);
  } else if (first === "--prune") {
    await prune(db, config.retentionDays);
    console.log(`Removed messages older than ${config.retentionDays} days.`);
  } else {
    const limit = Number(first) > 0 ? Number(first) : 40;
    const rows = await db.query<{ conversation_id: string; role: string; route: string; content: string; created_at: Date }>(
      "SELECT * FROM (SELECT id, conversation_id, role, route, content, created_at FROM chat_messages ORDER BY id DESC LIMIT $1) recent ORDER BY id",
      [limit],
    );
    for (const r of rows) console.log(`${new Date(r.created_at).toISOString()}  ${r.conversation_id}  ${r.role} [${r.route}]\n  ${r.content.replace(/\n/g, "\n  ")}`);
    console.log(`${rows.length} messages.`);
  }
} finally {
  await db.close();
  if (copy) await rm(copy, { recursive: true, force: true });
}
