// Request pipeline, with its dependencies passed in so it can be tested without Next.js or OpenAI.
import type { LanguageModel } from "ai";
import type { ChatRecord, ChatStore } from "./chat-store.ts";
import { crossOrigin, readCapped, reply, visitorKey } from "../http.ts";
import { LIMITS, type AssistantConfig } from "./config.ts";
import { fixedReply } from "./fixed-reply.ts";
import type { KnowledgeStore } from "./knowledge/index.ts";
import { streamReply, type Log } from "./orchestrator.ts";
import type { Limiter } from "./rate-limit.ts";
import { decide } from "./scope.ts";
import { parseConversation } from "./validation.ts";

export type Dependencies = {
  config: AssistantConfig;
  limiter: Limiter | null;
  createModel: (config: AssistantConfig & { apiKey: string; model: string }) => LanguageModel;
  log?: Log;
  /** Absent or null when no database is configured. */
  chat?: ChatStore | null;
  store?: KnowledgeStore;
};

const UNAVAILABLE = "The assistant is temporarily unavailable.";

const fail = (status: number, message: string, headers: Record<string, string> = {}) => reply(status, { message }, headers);

/** Saving never breaks or stalls a reply. Failures are logged without any message content. */
function recorder(chat: ChatStore | null | undefined, log?: Log) {
  return async (record: ChatRecord) => {
    if (!chat) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([chat.save(record), new Promise((_, reject) => (timer = setTimeout(() => reject(new Error("timeout")), LIMITS.saveMs)))]);
    } catch (error) {
      log?.("chat.save_failed", { name: error instanceof Error ? error.name : "unknown" });
    } finally {
      clearTimeout(timer);
    }
  };
}

export async function handleAssistantRequest(req: Request, { config, limiter, createModel, log, chat, store }: Dependencies): Promise<Response> {
  if (!config.enabled) return fail(404, "Not found.");
  const { apiKey, model } = config;
  if (!apiKey || !model || !limiter) {
    log?.("assistant.unconfigured", { apiKey: apiKey ? "set" : "missing", model: model ? "set" : "missing", limiter: limiter ? "set" : "missing" });
    return fail(503, UNAVAILABLE);
  }
  if (crossOrigin(req)) return fail(403, "Request not allowed.");
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return fail(415, "Invalid request.");

  const tooMany = (seconds: number, message: string) => fail(429, message, { "Retry-After": String(seconds) });
  try {
    const visitor = await limiter.visitor(visitorKey(req));
    if (!visitor.ok) return tooMany(visitor.retryAfterSeconds, visitor.retryAfterSeconds > LIMITS.windowMs / 1000 ? "You have reached today's message limit. The contact page is always available." : "You have sent a lot of messages. Please wait a few minutes.");

    const body = await readCapped(req, LIMITS.bodyBytes);
    if (body === null) return fail(413, "That request is too large.");
    const conversation = parseConversation(body);
    if (!conversation.ok) return fail(conversation.status, conversation.message);

    const { conversationId, messages } = conversation;
    const save = recorder(chat, log);
    const decision = decide(messages);
    await save({ conversationId, role: "user", content: messages.at(-1)!.parts[0].text, route: decision.kind === "model" ? "model" : decision.intent });

    // Answered here: no model call, so nothing counts against the daily model budget.
    if (decision.kind === "fixed") {
      await save({ conversationId, role: "assistant", content: decision.text, route: decision.intent });
      log?.("assistant.fixed", { intent: decision.intent });
      return fixedReply(decision);
    }

    const budget = await limiter.daily();
    if (!budget.ok) return tooMany(budget.retryAfterSeconds, "The assistant has reached today's limit. The contact page is always available.");

    return await streamReply({
      model: createModel({ ...config, apiKey, model }), config, messages, abortSignal: req.signal, log, store,
      record: (done) => save({ conversationId, role: "assistant", model, ...done }),
    });
  } catch (error) {
    log?.("assistant.failure", { name: error instanceof Error ? error.name : "unknown" });
    return fail(503, UNAVAILABLE);
  }
}
