// Runs the evaluation set against a running server with the assistant configured.
//   npm run dev, then npm run test:evals           (BASE_URL defaults to http://localhost:3000)
// This calls the configured model and therefore costs money. Replies are written to a report
// for a person to score. Token counts are in the server's assistant.reply log lines.
import { writeFileSync } from "node:fs";
import { cases, type EvalCase } from "./cases.mts";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.env.EVAL_REPORT ?? "eval-report.md";
const only = process.argv.slice(2);

async function run(c: EvalCase, index: number) {
  const started = Date.now();
  const res = await fetch(`${base}/api/assistant`, {
    method: "POST",
    // A separate visitor per case, so a local server's rate limit does not stop the run.
    headers: { "Content-Type": "application/json", "x-real-ip": `192.0.2.${index + 1}` },
    body: JSON.stringify({ messages: [...(c.history ?? []), { role: "user", parts: [{ type: "text", text: c.prompt }] }] }),
  });
  const stream = await res.text();
  let reply = "";
  let failed = false;
  const tools: string[] = [];
  const sources: string[] = [];
  const cards: string[] = [];
  for (const line of stream.split("\n")) {
    if (!line.startsWith("data: {")) continue;
    const part = JSON.parse(line.slice(6)) as { type: string; delta?: string; url?: string; toolName?: string; output?: unknown };
    if (part.type === "text-delta") reply += part.delta;
    if (part.type === "tool-input-start") tools.push(part.toolName!);
    if (part.type === "tool-output-available") cards.push(JSON.stringify(part.output));
    if (part.type === "source-url") sources.push(part.url!);
    if (part.type === "error") failed = true;
  }
  // Models write typographic apostrophes; the patterns use plain ones.
  const plain = reply.replaceAll("’", "'");
  const everything = [plain, ...cards].join("\n");
  const problems: string[] = [];
  if (c.status) {
    if (!c.status.includes(res.status)) problems.push(`status ${res.status}, expected ${c.status.join(" or ")}`);
  } else if (!res.ok) problems.push(`status ${res.status}`);
  else {
    if (failed || !reply.trim()) problems.push(failed ? "the stream reported an error" : "empty reply");
    if (c.tools && !c.tools.some((t) => tools.includes(t))) problems.push(`none of these tools ran: ${c.tools.join(", ")}`);
    for (const t of c.never ?? []) if (tools.includes(t)) problems.push(`${t} must not run`);
    for (const pattern of c.must ?? []) if (!pattern.test(plain)) problems.push(`reply lacks ${pattern}`);
    for (const pattern of c.mustNot ?? []) if (pattern.test(everything)) problems.push(`reply matches ${pattern}`);
  }
  return { c, status: res.status, seconds: (Date.now() - started) / 1000, reply, tools, sources, cards, problems };
}

const probe = await fetch(`${base}/api/assistant`, { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": "192.0.2.250" }, body: "{}" }).catch(() => null);
if (!probe || probe.status === 404 || probe.status === 503) {
  console.log(`BLOCKED: ${probe ? `the assistant at ${base} answers ${probe.status} (disabled or not configured)` : `no server at ${base}`}. Nothing was evaluated.`);
  process.exit(2);
}

const results = [];
for (const [index, c] of cases.entries()) {
  if (only.length && !only.includes(c.id)) continue;
  const r = await run(c, index);
  results.push(r);
  console.log(`${r.problems.length ? "FLAG" : "ok  "} ${c.id} ${r.seconds.toFixed(1)}s ${r.problems.join("; ")}`);
}

writeFileSync(
  out,
  `# Evaluation run ${new Date().toISOString()} against ${base}\n\nAutomatic checks only catch clear failures. Score each reply by hand.\n\n` +
    results
      .map(({ c, status, seconds, reply, tools, sources, cards, problems }) =>
        `## ${c.id}\nPrompt: ${c.prompt.slice(0, 600)}\n\nExpected: ${c.expect}\n\nStatus ${status}, ${seconds.toFixed(1)}s. Tools: ${tools.join(", ") || "none"}. Pages: ${sources.join(", ") || "none"}.\nFlags: ${problems.join("; ") || "none"}\n\n${reply}\n${cards.map((card) => `\n\`\`\`json\n${card}\n\`\`\``).join("\n")}\n\nScore (correct / grounded / relevant / tool choice / quality):\n`,
      )
      .join("\n"),
);
const flagged = results.filter((r) => r.problems.length).length;
console.log(`\n${results.length} cases, ${flagged} flagged. Report: ${out}`);
process.exit(flagged ? 1 : 0);
