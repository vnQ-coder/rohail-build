// Finds configuration mistakes before a deployment does. It reports names, never values.
import { readUpstash } from "./rate-limit.ts";

type Env = Record<string, string | undefined>;
export type Finding = { level: "error" | "warning"; message: string };

const EFFORTS = ["none", "minimal", "low", "medium", "high", "xhigh", "max", "off"];

export function checkEnv(env: Env, production: boolean): Finding[] {
  const findings: Finding[] = [];
  const error = (message: string) => findings.push({ level: "error", message });
  const warning = (message: string) => findings.push({ level: "warning", message });
  const set = (name: string) => Boolean(env[name]?.trim());
  const strict = production ? error : warning;

  for (const [name, value] of Object.entries(env)) {
    if (name.startsWith("NEXT_PUBLIC_") && (/KEY|TOKEN|SECRET|PASSWORD/.test(name) || /^(sk-|re_)/.test(value ?? ""))) {
      error(`${name} is sent to every browser. Secrets must not use the NEXT_PUBLIC_ prefix.`);
    }
  }

  const site = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (site) {
    const local = /\/\/(localhost|127\.0\.0\.1)/.test(site);
    if (production && local) error("NEXT_PUBLIC_SITE_URL points at localhost. Set the public domain, or leave it unset on Vercel.");
    else if (!local && !site.startsWith("https://")) warning("NEXT_PUBLIC_SITE_URL should start with https://.");
  }

  const contact = ["RESEND_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL"];
  const missing = contact.filter((n) => !set(n));
  if (missing.length) strict(`The contact form will not send: missing ${missing.join(", ")}.`);

  const flag = env.AI_ASSISTANT_ENABLED?.trim();
  if (flag && flag !== "true" && flag !== "false") warning('AI_ASSISTANT_ENABLED is neither "true" nor "false"; the assistant is off.');
  const half = [["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"], ["KV_REST_API_URL", "KV_REST_API_TOKEN"]].filter(([a, b]) => set(a) !== set(b));
  for (const [a, b] of half) warning(`Only one of ${a} and ${b} is set.`);
  if (flag !== "true") return findings;

  for (const name of ["OPENAI_API_KEY", "OPENAI_MODEL"]) if (!set(name)) error(`${name} is required while the assistant is enabled.`);
  const effort = env.OPENAI_REASONING_EFFORT?.trim();
  if (effort && !EFFORTS.includes(effort)) warning("OPENAI_REASONING_EFFORT is not a recognised value and will be omitted.");
  const daily = env.AI_DAILY_REQUEST_LIMIT?.trim();
  if (daily && !/^\d+$/.test(daily)) warning("AI_DAILY_REQUEST_LIMIT is not a whole number; the default applies.");
  if (!readUpstash(env)) strict("No Upstash Redis credentials: a deployed assistant refuses every request.");
  if (!set("DATABASE_URL") && !set("POSTGRES_URL")) strict("No DATABASE_URL: a deployed assistant saves no conversations and uses keyword search only.");
  const days = env.CHAT_RETENTION_DAYS?.trim();
  if (days && !/^[1-9]\d*$/.test(days)) warning("CHAT_RETENTION_DAYS is not a positive whole number; the default applies.");
  if (set("OPENAI_BASE_URL")) strict("OPENAI_BASE_URL redirects visitor conversations and the API key to another server. Remove it.");
  if (production && env.AI_ALLOW_MEMORY_LIMITER?.trim() === "true") warning("AI_ALLOW_MEMORY_LIMITER is for local use. It does not limit across instances.");
  return findings;
}
