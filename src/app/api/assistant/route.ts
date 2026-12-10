import { chatStore, type ChatStore } from "@/lib/ai/chat-store";
import { readConfig, type AssistantConfig } from "@/lib/ai/config";
import { handleAssistantRequest } from "@/lib/ai/handler";
import { knowledge, type KnowledgeStore } from "@/lib/ai/knowledge";
import { documents } from "@/lib/ai/knowledge/documents";
import { vectorStore } from "@/lib/ai/knowledge/vector";
import { createEmbedder, createModel } from "@/lib/ai/provider";
import { createLimiter, type Limiter } from "@/lib/ai/rate-limit";
import { sharedDb } from "@/lib/db/client";

export const runtime = "nodejs";
export const maxDuration = 60;

const log = (event: string, data: Record<string, string | number | undefined>) => console.info(event, JSON.stringify(data));

// Reused across requests on a warm instance (required for the local in-memory limiter).
let limiter: Limiter | null | undefined;
let services: { chat: ChatStore | null; store: KnowledgeStore } | undefined;

function connect(config: AssistantConfig) {
  const db = sharedDb({ url: config.databaseUrl, localDir: config.localDbDir });
  if (!db) return { chat: null, store: knowledge };
  const embedder = config.apiKey && config.embeddingModel ? createEmbedder(config.apiKey, config.embeddingModel) : null;
  return {
    chat: chatStore(db, config.retentionDays),
    store: embedder ? vectorStore({ db, embedder, keyword: knowledge, documents, log }) : knowledge,
  };
}

export async function POST(req: Request) {
  const config = readConfig(process.env);
  limiter ??= createLimiter(config);
  if (config.enabled) services ??= connect(config);
  return handleAssistantRequest(req, { config, limiter, createModel, log, ...services });
}
