// The assistant depends only on these types, so storage can change without touching callers.

/**
 * `portfolio`: a statement published on the site. `capability`: a listed skill area, which is not
 * proof of delivered work. `concept`: an independent study. `production`: substantiated real work.
 */
export type Provenance = "portfolio" | "capability" | "concept" | "production";

export type KnowledgeDocument = {
  id: string;
  title: string;
  /** Page on this site where the visitor can read the same material. */
  url: string;
  provenance: Provenance;
  /** Extra words that should find this document. */
  tags: string[];
  text: string;
};

export type Source = { id: string; title: string; url: string };

/**
 * `matched`: passages answer to the words in the question. `overview`: a broad question about the
 * portfolio. `none`: nothing documented supports an answer.
 */
export type Retrieval = { evidence: "matched" | "overview" | "none"; passages: KnowledgeDocument[]; sources: Source[] };

export type Query = { question: string; previousQuestion?: string };

export type KnowledgeStore = { search(query: Query): Promise<Retrieval> };
