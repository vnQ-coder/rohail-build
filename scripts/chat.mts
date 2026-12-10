// Terminal conversation with a running local server, until the assistant panel exists.
// Usage: npm run dev, then npm run ai:chat (set AI_CHAT_URL if the server is not on port 3000).
import { createInterface } from "node:readline/promises";

const url = `${process.env.AI_CHAT_URL ?? "http://localhost:3000"}/api/assistant`;
const messages: { role: "user" | "assistant"; parts: { type: "text"; text: string }[] }[] = [];
const terminal = createInterface({ input: process.stdin, output: process.stdout });
terminal.on("close", () => process.exit(0));

console.log(`Chatting with ${url}. Press Ctrl+C to leave.`);

for (;;) {
  const question = (await terminal.question("\nYou: ")).trim();
  if (!question) continue;
  messages.push({ role: "user", parts: [{ type: "text", text: question }] });
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
    if (!res.ok || !res.body) {
      const { message } = (await res.json().catch(() => ({}))) as { message?: string };
      console.log(`[${res.status}] ${message ?? "Request failed."}`);
      messages.pop();
      continue;
    }
    process.stdout.write("AI: ");
    let reply = "";
    const sources: string[] = [];
    let buffer = "";
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      const lines = (buffer + chunk).split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: {")) continue;
        const part = JSON.parse(line.slice(6)) as { type: string; delta?: string; errorText?: string; url?: string; title?: string; toolName?: string; output?: unknown };
        if (part.type === "text-delta") {
          reply += part.delta;
          process.stdout.write(part.delta ?? "");
        }
        if (part.type === "tool-input-start") process.stdout.write(`\n[${part.toolName}]\n`);
        if (part.type === "tool-output-available") process.stdout.write(`${JSON.stringify(part.output, null, 2)}\n`);
        if (part.type === "source-url") sources.push(`${part.title} (${part.url})`);
        if (part.type === "error") process.stdout.write(part.errorText ?? "Error.");
      }
    }
    process.stdout.write("\n");
    if (sources.length) console.log(`Related pages: ${sources.join("; ")}`);
    if (reply) messages.push({ role: "assistant", parts: [{ type: "text", text: reply }] });
    else messages.pop();
  } catch {
    console.log(`Could not reach ${url}. Is the server running?`);
    messages.pop();
  }
}
