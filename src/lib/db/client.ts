// One small database interface over two PostgreSQL drivers: a hosted server through DATABASE_URL,
// or, for local work only, PGlite (PostgreSQL embedded in this process, files under .data/).
// Both have pgvector.

export type Db = {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  close(): Promise<void>;
};

export type DbSettings = { url?: string; localDir?: string };

const SCHEMA = [
  "CREATE EXTENSION IF NOT EXISTS vector",
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGSERIAL PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    route TEXT NOT NULL,
    model TEXT,
    input_tokens INTEGER,
    output_tokens INTEGER,
    latency_ms INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  "CREATE INDEX IF NOT EXISTS chat_messages_conversation ON chat_messages (conversation_id, id)",
  "CREATE INDEX IF NOT EXISTS chat_messages_created ON chat_messages (created_at)",
  `CREATE TABLE IF NOT EXISTS knowledge_vectors (
    id TEXT PRIMARY KEY,
    hash TEXT NOT NULL,
    embedding vector NOT NULL
  )`,
];

async function connect({ url, localDir }: DbSettings): Promise<Db> {
  if (url) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({ connectionString: url, max: 3, connectionTimeoutMillis: 3_000, query_timeout: 5_000, idleTimeoutMillis: 10_000 });
    pool.on("error", () => {});
    return { query: async <T,>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[], close: () => pool.end() };
  }
  const [{ PGlite }, { vector }] = await Promise.all([import("@electric-sql/pglite"), import("@electric-sql/pglite-pgvector")]);
  if (!localDir!.startsWith("memory://")) {
    const { mkdir } = await import("node:fs/promises");
    await mkdir(localDir!, { recursive: true });
  }
  const lite = await PGlite.create(localDir!, { extensions: { vector } });
  return { query: async <T,>(sql: string, params?: unknown[]) => (await lite.query(sql, params)).rows as T[], close: () => lite.close() };
}

/** Connects and creates the tables if they are missing. */
export async function openDb(settings: DbSettings): Promise<Db> {
  const db = await connect(settings);
  for (const statement of SCHEMA) await db.query(statement);
  return db;
}

// Kept on globalThis so a development reload does not open the embedded database twice.
const cache = globalThis as { assistantDb?: Promise<Db> };

/** The shared connection, or null when no database is configured. A failed attempt is retried later. */
export function sharedDb(settings: DbSettings): (() => Promise<Db>) | null {
  if (!settings.url && !settings.localDir) return null;
  return () =>
    (cache.assistantDb ??= openDb(settings).catch((error) => {
      cache.assistantDb = undefined;
      throw error;
    }));
}
