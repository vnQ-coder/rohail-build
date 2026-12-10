// Request windows, shared by the contact form and the assistant. Upstash Redis when configured;
// per-process memory otherwise, which serverless instances do not share.
import { createHmac } from "node:crypto";
import { Ratelimit, type Duration } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type Verdict = { ok: true } | { ok: false; retryAfterSeconds: number };
export type Check = (key: string) => Promise<Verdict>;
export type Rule = { name: string; requests: number; ms: number };
export type Credentials = { url: string; token: string };

export function readUpstash(env: Record<string, string | undefined>): Credentials | undefined {
  // The Vercel Marketplace integration uses the KV_ names; a hand-made database uses the others.
  for (const [u, t] of [["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"], ["KV_REST_API_URL", "KV_REST_API_TOKEN"]]) {
    const url = env[u]?.trim();
    const token = env[t]?.trim();
    if (url && token) return { url, token };
  }
  return undefined;
}

export const connect = (c: Credentials) => new Redis({ ...c, retry: { retries: 1 }, signal: () => AbortSignal.timeout(3_000) });

export function memoryWindow({ requests, ms }: Rule, now: () => number = Date.now): Check {
  const hits = new Map<string, number[]>();
  return async (key) => {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((h) => t - h < ms);
    if (recent.length >= requests) return { ok: false, retryAfterSeconds: Math.ceil((ms - (t - recent[0])) / 1000) };
    if (hits.size > 5_000) hits.clear();
    hits.set(key, [...recent, t]);
    return { ok: true };
  };
}

export function upstashWindow(credentials: Credentials, { name, requests, ms }: Rule): Check {
  const window = `${Math.round(ms / 1000)} s` as Duration;
  const limiter = new Ratelimit({ redis: connect(credentials), limiter: Ratelimit.slidingWindow(requests, window), prefix: `rohail:${name}`, analytics: false });
  return async (key) => {
    // Visitor addresses are not stored as they are.
    const r = await limiter.limit(createHmac("sha256", credentials.token).update(key).digest("base64url"));
    // The library reports success when Redis times out. Treat that as unavailable instead.
    if (r.reason === "timeout") throw new Error("rate limiter timeout");
    return r.success ? { ok: true } : { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
  };
}

/** Applies each check in turn and stops at the first refusal. */
export const inOrder = (...checks: Check[]): Check => async (key) => {
  for (const check of checks) {
    const verdict = await check(key);
    if (!verdict.ok) return verdict;
  }
  return { ok: true };
};
