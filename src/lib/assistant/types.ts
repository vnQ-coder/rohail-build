// Shapes of what the server streams, derived from the tool definitions (types only: no server code
// reaches the browser).
import type { z } from "zod";
import type { matchProjects } from "../ai/tools/find-projects.ts";
import type { briefSchema } from "../ai/tools/discovery-brief.ts";
import type { proposalSchema } from "../ai/tools/propose-architecture.ts";
import type { InquiryDraft } from "../inquiry-draft.ts";

export type ProjectsOutput = Awaited<ReturnType<typeof matchProjects>>;
export type ProposalOutput = z.infer<typeof proposalSchema> & { kind: "hypothetical-proposal"; notice: string };
export type BriefOutput = z.infer<typeof briefSchema> & { kind: "discovery-brief"; notice: string };
export type InquiryOutput = { kind: "inquiry-draft"; notice: string; draft: InquiryDraft };

export type Card =
  | { tool: "findProjects"; data: ProjectsOutput }
  | { tool: "proposeArchitecture"; data: ProposalOutput }
  | { tool: "createDiscoveryBrief"; data: BriefOutput }
  | { tool: "prepareInquiry"; data: InquiryOutput };
