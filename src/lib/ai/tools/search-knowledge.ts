// Personal knowledge: further lookups beyond what was retrieved before the first model step.
import { tool } from "ai";
import { z } from "zod";
import { provenanceLabel } from "../knowledge/documents.ts";
import type { KnowledgeStore, Source } from "../knowledge/types.ts";
import { line } from "./shared.ts";

export const searchKnowledge = (store: KnowledgeStore, found: (sources: Source[]) => void) =>
  tool({
    description: "Search approved portfolio material about the owner: profile, capabilities, projects, process and contact. Use it when the material already provided does not cover the question.",
    inputSchema: z.object({ query: line(300).describe("Subject keywords") }),
    strict: false,
    execute: async ({ query }) => {
      const result = await store.search({ question: query });
      found(result.sources);
      return {
        evidence: result.evidence,
        passages: result.passages.map((p) => ({ title: p.title, page: p.url, label: provenanceLabel[p.provenance], text: p.text })),
        ...(result.evidence === "none" ? { note: "Nothing documented matches. Say it is not documented." } : {}),
      };
    },
  });
