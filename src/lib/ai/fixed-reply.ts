// A reply written here, sent in the same stream format a model reply uses.
import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import type { Decision } from "./scope.ts";

export function fixedReply({ text, sources }: Extract<Decision, { kind: "fixed" }>): Response {
  return createUIMessageStreamResponse({
    headers: { "Cache-Control": "no-store" },
    stream: createUIMessageStream({
      execute({ writer }) {
        writer.write({ type: "start" });
        writer.write({ type: "text-start", id: "fixed" });
        writer.write({ type: "text-delta", id: "fixed", delta: text });
        writer.write({ type: "text-end", id: "fixed" });
        for (const s of sources) writer.write({ type: "source-url", sourceId: s.id, url: s.url, title: s.title });
        writer.write({ type: "finish" });
      },
    }),
  });
}
