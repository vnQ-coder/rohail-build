import { connect, inOrder, memoryWindow, upstashWindow, type Check, type Credentials, type Rule, type Verdict } from "../rate-limit.ts";
import type { AssistantConfig } from "./config.ts";
import { LIMITS } from "./limits.ts";

export type Limiter = {
  /** Per-visitor windows. Called for every request. */
  visitor: Check;
  /** Site-wide daily spend guard. Called only when a model call is about to be made. */
  daily(): Promise<Verdict>;
};

export const VISITOR_RULES: Rule[] = [
  { name: "assistant:window", requests: LIMITS.requestsPerWindow, ms: LIMITS.windowMs },
  { name: "assistant:visitor-day", requests: LIMITS.requestsPerVisitorDay, ms: 86_400_000 },
];

const day = (now: number) => new Date(now).toISOString().slice(0, 10);
const untilTomorrow = (now: number) => Math.ceil((Date.parse(`${day(now)}T00:00:00Z`) + 86_400_000 - now) / 1000);

/** Per-process counters. Local development and tests only. */
export function memoryLimiter(dailyRequests: number, now: () => number = Date.now): Limiter {
  let today = "";
  let used = 0;
  return {
    visitor: inOrder(...VISITOR_RULES.map((rule) => memoryWindow(rule, now))),
    async daily() {
      const t = now();
      if (day(t) !== today) {
        today = day(t);
        used = 0;
      }
      if (used >= dailyRequests) return { ok: false, retryAfterSeconds: untilTomorrow(t) };
      used++;
      return { ok: true };
    },
  };
}

export function upstashLimiter(credentials: Credentials, dailyRequests: number): Limiter {
  const redis = connect(credentials);
  return {
    visitor: inOrder(...VISITOR_RULES.map((rule) => upstashWindow(credentials, rule))),
    async daily() {
      const now = Date.now();
      const key = `rohail:assistant:day:${day(now)}`;
      const count = await redis.incr(key);
      if (typeof count !== "number") throw new Error("unexpected limiter response");
      if (count === 1) await redis.expire(key, 172_800);
      return count <= dailyRequests ? { ok: true } : { ok: false, retryAfterSeconds: untilTomorrow(now) };
    },
  };
}

/** Returns null when no acceptable limiter exists, so the endpoint can fail closed. */
export function createLimiter(config: AssistantConfig): Limiter | null {
  if (config.upstash) return upstashLimiter(config.upstash, config.dailyRequests);
  return config.memoryLimiterAllowed ? memoryLimiter(config.dailyRequests) : null;
}
