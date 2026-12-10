// The complete list of things the model can do. None has side effects, calls another model,
// reads files, runs code or fetches URLs.
import type { ToolSet } from "ai";
import { LIMITS } from "../config.ts";
import type { KnowledgeStore, Source } from "../knowledge/types.ts";
import { createDiscoveryBrief } from "./discovery-brief.ts";
import { findProjects } from "./find-projects.ts";
import { prepareInquiry } from "./prepare-inquiry.ts";
import { proposeArchitecture } from "./propose-architecture.ts";
import { searchKnowledge } from "./search-knowledge.ts";

export const TOOL_LIMIT_MESSAGE = "Tool limit reached. Answer with what you already have.";

/** One toolbox per request: it counts executions and collects the pages that were looked up. */
export function createToolbox(store: KnowledgeStore) {
  const sources: Source[] = [];
  const called: string[] = [];
  const all: ToolSet = {
    searchKnowledge: searchKnowledge(store, (found) => sources.push(...found)),
    findProjects,
    proposeArchitecture,
    createDiscoveryBrief,
    prepareInquiry,
  };
  const tools: ToolSet = Object.fromEntries(
    Object.entries(all).map(([name, t]) => [
      name,
      {
        ...t,
        execute: async (...args: Parameters<NonNullable<typeof t.execute>>) => {
          if (called.length >= LIMITS.toolCalls) return { error: TOOL_LIMIT_MESSAGE };
          called.push(name);
          return t.execute!(...args);
        },
      },
    ]),
  );
  return { tools, sources, called };
}
