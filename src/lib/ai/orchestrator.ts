// One orchestrator: instructions, retrieval, tools and limits around a single model loop.
import { convertToModelMessages, createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream, type LanguageModel, type UIMessageChunk } from "ai";
import { LIMITS, type AssistantConfig } from "./config.ts";
import { systemInstructions } from "./instructions.ts";
import { knowledge, type KnowledgeStore, type Source } from "./knowledge/index.ts";
import { providerOptions } from "./provider.ts";
import { createToolbox } from "./tools/index.ts";
import type { ChatMessage } from "./validation.ts";

export const STREAM_ERROR = "The assistant could not complete that reply. Please try again.";

export type Completed = { content: string; route: "model" | "error" | "stopped"; inputTokens?: number; outputTokens?: number; latencyMs: number };

type Options = { model: LanguageModel; config: AssistantConfig; messages: ChatMessage[]; abortSignal: AbortSignal; log?: Log; store?: KnowledgeStore; record?: (reply: Completed) => Promise<void> };

/** Operational facts only. Message content is never logged. */
export type Log = (event: string, data: Record<string, string | number | undefined>) => void;

const errorKind = (error: unknown) => {
  const e = error as { name?: string; statusCode?: number };
  return { name: e?.name ?? "unknown", status: e?.statusCode };
};

const MAX_SOURCES = 4;

/** Adds the related pages just before the reply closes. A failed reply gets none. */
function withSources(collect: () => Source[]) {
  let failed = false;
  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    transform(chunk, controller) {
      if (chunk.type === "error" || chunk.type === "abort") failed = true;
      if (chunk.type === "finish" && !failed) {
        const unique = new Map(collect().map((s) => [s.url, s]));
        for (const s of [...unique.values()].slice(0, MAX_SOURCES)) controller.enqueue({ type: "source-url", sourceId: s.id, url: s.url, title: s.title });
      }
      controller.enqueue(chunk);
    },
  });
}

/** Hands over the finished reply text once, whether it completed, failed or was stopped. */
function recording(done: (text: string, route: Completed["route"]) => Promise<void>) {
  const texts = new Map<string, string>();
  let failed = false;
  let saved = false;
  const finish = async (route: Completed["route"]) => {
    if (saved) return;
    saved = true;
    await done([...texts.values()].join("\n\n").trim(), failed ? "error" : route);
  };
  return new TransformStream<UIMessageChunk, UIMessageChunk>({
    async transform(chunk, controller) {
      if (chunk.type === "text-delta") texts.set(chunk.id, (texts.get(chunk.id) ?? "") + chunk.delta);
      if (chunk.type === "error") failed = true;
      if (chunk.type === "abort") await finish("stopped");
      controller.enqueue(chunk);
    },
    // Runs before the stream closes: token counts are known and a serverless function is still alive.
    flush: () => finish("model"),
    cancel: () => finish("stopped"),
  } as Transformer<UIMessageChunk, UIMessageChunk>);
}

export async function streamReply({ model, config, messages, abortSignal, log = () => {}, store = knowledge, record }: Options): Promise<Response> {
  const started = Date.now();
  const [question, previousQuestion] = messages.filter((m) => m.role === "user").map((m) => m.parts[0].text).reverse();
  const retrieval = await store.search({ question, previousQuestion });
  const toolbox = createToolbox(store);
  let used: { inputTokens?: number; outputTokens?: number } = {};
  const result = streamText({
    model,
    instructions: systemInstructions(retrieval),
    messages: await convertToModelMessages(messages),
    maxOutputTokens: LIMITS.outputTokens,
    tools: toolbox.tools,
    // The last permitted step must answer in words.
    prepareStep: ({ stepNumber }) => (stepNumber >= LIMITS.steps - 1 ? { toolChoice: "none" as const } : undefined),
    stopWhen: isStepCount(LIMITS.steps),
    maxRetries: 1,
    abortSignal,
    timeout: { totalMs: LIMITS.totalMs },
    providerOptions: providerOptions(config),
    onError: ({ error }) => log("assistant.error", { ...errorKind(error), ms: Date.now() - started }),
    onEnd: ({ finishReason, usage }) => {
      used = { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens };
      log("assistant.reply", { finishReason, evidence: retrieval.evidence, passages: retrieval.passages.length, tools: toolbox.called.join(",") || undefined, ...used, ms: Date.now() - started });
    },
  });
  return createUIMessageStreamResponse({
    headers: { "Cache-Control": "no-store" },
    stream: toUIMessageStream({ stream: result.stream, sendReasoning: false, onError: () => STREAM_ERROR }).pipeThrough(withSources(() => [...toolbox.sources, ...retrieval.sources]))
      .pipeThrough(recording(async (content, route) => record?.({ content, route, ...used, latencyMs: Date.now() - started }))),
  });
}
