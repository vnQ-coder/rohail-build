import { documents } from "./documents.ts";
import { createKnowledgeStore } from "./search.ts";

export const knowledge = createKnowledgeStore(documents);
export type { KnowledgeStore, Retrieval, Source } from "./types.ts";
