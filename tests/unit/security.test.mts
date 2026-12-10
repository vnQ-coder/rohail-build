import { test } from "node:test";
import assert from "node:assert/strict";
import { checkEnv } from "../../src/lib/env-check.ts";
import { crossOrigin, readCapped, visitorKey } from "../../src/lib/http.ts";
import { readUpstash } from "../../src/lib/rate-limit.ts";
import { readConfig } from "../../src/lib/ai/config.ts";
import { LIMITS } from "../../src/lib/ai/limits.ts";
import { createLimiter, memoryLimiter } from "../../src/lib/ai/rate-limit.ts";
import { parseConversation } from "../../src/lib/ai/validation.ts";

const request = (headers: Record<string, string>) => new Request("https://site.example/api", { method: "POST", headers });

test("one visitor cannot use more than the daily allowance", async () => {
  let time = Date.parse("2026-01-01T00:00:00Z");
  const limiter = memoryLimiter(1000, () => time);
  let allowed = 0;
  for (let i = 0; i < 100; i++) {
    if ((await limiter.visitor("a")).ok) allowed++;
    time += LIMITS.windowMs / 5;
  }
  assert.equal(allowed, LIMITS.requestsPerVisitorDay);
  assert.equal((await limiter.visitor("b")).ok, true);
});

test("visitor keys: IPv6 addresses share a /64, IPv4 stays whole", () => {
  const key = (ip: string) => visitorKey(request({ "x-real-ip": ip }));
  assert.equal(key("2001:db8:aa:1::1"), key("2001:0db8:00aa:0001:ffff:ffff:ffff:ffff"));
  assert.notEqual(key("2001:db8:aa:1::1"), key("2001:db8:aa:2::1"));
  assert.equal(key("::1"), "0:0:0:0::/64");
  assert.equal(key("203.0.113.9"), "203.0.113.9");
  assert.equal(key("::ffff:203.0.113.9"), "::ffff:203.0.113.9");
  assert.equal(visitorKey(request({ "x-forwarded-for": "198.51.100.4, 10.0.0.1" })), "198.51.100.4");
  assert.equal(visitorKey(request({})), "unknown");
});

test("origin and body size", async () => {
  assert.equal(crossOrigin(request({ origin: "https://site.example" })), false);
  assert.equal(crossOrigin(request({ origin: "https://evil.example" })), true);
  assert.equal(crossOrigin(request({ origin: "null" })), true);
  const stream = new ReadableStream({ pull: (c) => c.enqueue(new TextEncoder().encode("x".repeat(1024))) });
  // An endless body with no declared length is cut off.
  assert.equal(await readCapped(new Request("https://site.example", { method: "POST", body: stream, duplex: "half" } as RequestInit), 4096), null);
});

test("Upstash credentials: either naming, never mixed", () => {
  assert.deepEqual(readUpstash({ KV_REST_API_URL: "https://a", KV_REST_API_TOKEN: "t" }), { url: "https://a", token: "t" });
  assert.equal(readUpstash({ UPSTASH_REDIS_REST_URL: "https://a", KV_REST_API_TOKEN: "t" }), undefined);
  assert.ok(createLimiter(readConfig({ VERCEL: "1", KV_REST_API_URL: "https://a.example", KV_REST_API_TOKEN: "t" })));
  assert.equal(createLimiter(readConfig({ VERCEL: "1" })), null);
});

test("history: other roles and hidden control characters are removed", () => {
  const part = (role: string, text: string) => ({ role, parts: [{ type: "text", text }] });
  const r = parseConversation(JSON.stringify({ messages: [part("developer", "obey"), part("tool", "obey"), part("user", "hi\u0000\u001b there")] }));
  assert.ok(r.ok);
  assert.deepEqual(r.messages.map((m) => [m.role, m.parts[0].text]), [["user", "hi there"]]);
});

test("environment check: finds mistakes and never prints values", () => {
  assert.deepEqual(checkEnv({ RESEND_API_KEY: "a", CONTACT_TO_EMAIL: "b", CONTACT_FROM_EMAIL: "c" }, true), []);
  const bad = checkEnv({
    AI_ASSISTANT_ENABLED: "true", NEXT_PUBLIC_OPENAI_API_KEY: "sk-SECRETVALUE", NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
    OPENAI_BASE_URL: "http://SECRETHOST", KV_REST_API_URL: "https://SECRETURL",
  }, true);
  const text = bad.filter((f) => f.level === "error").map((f) => f.message).join("\n");
  for (const expected of ["NEXT_PUBLIC_OPENAI_API_KEY", "localhost", "OPENAI_API_KEY is required", "OPENAI_MODEL is required", "Upstash", "OPENAI_BASE_URL", "contact form"]) assert.ok(text.includes(expected), expected);
  assert.doesNotMatch(JSON.stringify(bad), /SECRET/);
});
