// Assistant configuration. Server-only: client components import limits.ts instead.
import { readUpstash, type Credentials } from "../rate-limit.ts";
import { LIMITS } from "./limits.ts";

export { LIMITS };

const EFFORTS = ["none", "minimal", "low", "medium", "high", "xhigh", "max"] as const;
export type ReasoningEffort = (typeof EFFORTS)[number];

export type AssistantConfig = {
  enabled: boolean;
  apiKey?: string;
  model?: string;
  /** Omitted from the provider call when undefined. */
  reasoningEffort?: ReasoningEffort;
  dailyRequests: number;
  upstash?: Credentials;
  /** Hosted PostgreSQL. */
  databaseUrl?: string;
  /** Embedded database folder, only for local work. */
  localDbDir?: string;
  retentionDays: number;
  /** Undefined turns vector retrieval off. */
  embeddingModel?: string;
  /** Per-instance limiting is only acceptable for local work. */
  memoryLimiterAllowed: boolean;
};

type Env = Record<string, string | undefined>;

export function readConfig(env: Env): AssistantConfig {
  const value = (name: string) => env[name]?.trim() || undefined;
  const daily = Number(value("AI_DAILY_REQUEST_LIMIT") ?? LIMITS.defaultDailyRequests);
  const effort = value("OPENAI_REASONING_EFFORT") ?? "low";
  const local = !env.VERCEL && (env.NODE_ENV !== "production" || value("AI_ALLOW_LOCAL_DB") === "true");
  const days = Number(value("CHAT_RETENTION_DAYS") ?? LIMITS.defaultRetentionDays);
  const embedding = value("OPENAI_EMBEDDING_MODEL") ?? "text-embedding-3-small";
  return {
    databaseUrl: value("DATABASE_URL") ?? value("POSTGRES_URL"),
    localDbDir: local ? (value("AI_LOCAL_DB_DIR") ?? ".data/db") : undefined,
    retentionDays: Number.isInteger(days) && days > 0 ? days : LIMITS.defaultRetentionDays,
    embeddingModel: embedding === "off" ? undefined : embedding,
    enabled: value("AI_ASSISTANT_ENABLED") === "true",
    apiKey: value("OPENAI_API_KEY"),
    model: value("OPENAI_MODEL"),
    reasoningEffort: EFFORTS.find((e) => e === effort),
    dailyRequests: Number.isInteger(daily) && daily >= 0 ? daily : LIMITS.defaultDailyRequests,
    upstash: readUpstash(env),
    memoryLimiterAllowed: !env.VERCEL && (env.NODE_ENV !== "production" || value("AI_ALLOW_MEMORY_LIMITER") === "true"),
  };
}
