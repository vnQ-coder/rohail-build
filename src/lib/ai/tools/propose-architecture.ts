// Engineering advisor. The model fills the structure; this only validates and labels it.
import { tool } from "ai";
import { z } from "zod";
import { line, list } from "./shared.ts";

export const PROPOSAL_NOTICE = "Hypothetical proposal based on general engineering knowledge and the stated assumptions. It is not work the portfolio owner has built, and not a final engineering commitment.";

export const proposalSchema = z.object({
  title: line(120),
  requirements: list(1, 8),
  assumptions: list(1, 8),
  components: z.array(z.object({ name: line(60), responsibility: line(200) })).min(2).max(10),
  technologyChoices: z.array(z.object({ choice: line(80), reason: line() })).min(1).max(8),
  tradeoffs: list(1, 6),
  risks: list(1, 6),
  scalability: list(1, 6),
  security: list(1, 6),
  openQuestions: list(0, 6),
});

export const proposeArchitecture = tool({
  description: "Present a structured architecture proposal. Use only when the requirements are clear enough; otherwise ask clarifying questions instead. The visitor sees it as a labelled card. Keep every entry short.",
  inputSchema: proposalSchema,
  strict: false,
  execute: async (proposal) => ({ kind: "hypothetical-proposal" as const, notice: PROPOSAL_NOTICE, ...proposal }),
});
