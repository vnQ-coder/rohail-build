import { z } from "zod";
import { LIMITS } from "./config.ts";

export type ChatMessage = { id: string; role: "user" | "assistant"; parts: { type: "text"; text: string }[] };

const CONVERSATION_ID = /^[A-Za-z0-9_-]{8,64}$/;

const incoming = z.object({
  id: z.unknown().optional(),
  messages: z
    .array(
      z.object({
        role: z.string(),
        parts: z.array(z.object({ type: z.string(), text: z.unknown().optional() })).max(50),
      }),
    )
    .min(1)
    .max(100),
});

export type ParseResult = { ok: true; messages: ChatMessage[]; conversationId: string } | { ok: false; status: 400 | 422; message: string };

const invalid: ParseResult = { ok: false, status: 400, message: "Invalid request." };

/**
 * The conversation is held by the browser, so all of it is untrusted. Only user and assistant
 * text survives: client-supplied system messages, tool calls, tool results and files are dropped.
 */
export function parseConversation(raw: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return invalid;
  }
  const parsed = incoming.safeParse(json);
  if (!parsed.success) return invalid;

  const cleaned = parsed.data.messages.flatMap((m) => {
    if (m.role !== "user" && m.role !== "assistant") return [];
    const text = m.parts
      .flatMap((p) => (p.type === "text" && typeof p.text === "string" ? [p.text] : []))
      .join("\n")
      // Strip control characters other than tab and newline.
      .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
      .trim();
    return text ? [{ role: m.role as "user" | "assistant", text }] : [];
  });

  const latest = cleaned.at(-1);
  if (!latest || latest.role !== "user") return invalid;
  if (latest.text.length > LIMITS.userMessageChars) {
    return { ok: false, status: 422, message: `Please keep messages under ${LIMITS.userMessageChars} characters.` };
  }

  // Keep the newest messages that fit both budgets.
  const kept: typeof cleaned = [];
  let chars = 0;
  for (let i = cleaned.length - 1; i >= 0 && kept.length < LIMITS.historyMessages; i--) {
    const m = cleaned[i];
    const text = m.text.slice(0, m.role === "user" ? LIMITS.userMessageChars : LIMITS.assistantMessageChars);
    if (chars + text.length > LIMITS.historyChars) break;
    chars += text.length;
    kept.unshift({ role: m.role, text });
  }
  while (kept[0]?.role === "assistant") kept.shift();

  const { id } = parsed.data;
  const conversationId = typeof id === "string" && CONVERSATION_ID.test(id) ? id : crypto.randomUUID();

  return { ok: true, conversationId, messages: kept.map((m, i) => ({ id: `m${i}`, role: m.role, parts: [{ type: "text", text: m.text }] })) };
}
