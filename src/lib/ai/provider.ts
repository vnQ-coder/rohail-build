// The only module that knows which model provider is used.
import { createOpenAI } from "@ai-sdk/openai";
import { embedMany, type LanguageModel } from "ai";
import type { AssistantConfig } from "./config.ts";
import type { Embedder } from "./knowledge/vector.ts";

export function createModel(config: AssistantConfig & { apiKey: string; model: string }): LanguageModel {
  return createOpenAI({ apiKey: config.apiKey })(config.model);
}

export function createEmbedder(apiKey: string, model: string): Embedder {
  const embedding = createOpenAI({ apiKey }).embedding(model);
  return { model, embed: async (values) => (await embedMany({ model: embedding, values, maxRetries: 1, abortSignal: AbortSignal.timeout(8_000) })).embeddings };
}

export function providerOptions(config: AssistantConfig) {
  return {
    openai: {
      // Do not keep visitor conversations in the provider's response store.
      store: false,
      // The provider asks for detailed reasoning summaries unless told not to. None are shown.
      ...(config.reasoningEffort ? { reasoningEffort: config.reasoningEffort, reasoningSummary: null } : {}),
    },
  };
}
