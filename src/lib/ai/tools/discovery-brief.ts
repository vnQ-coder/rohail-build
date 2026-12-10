// Project discovery. There are deliberately no price or delivery-date fields.
import { tool } from "ai";
import { z } from "zod";
import { line, list } from "./shared.ts";

export const BRIEF_NOTICE = "Preliminary, AI-generated brief. It is not a quote, schedule, availability statement or engineering commitment.";
export const NOT_DISCUSSED = "Not discussed yet";

const stated = line(400).default(NOT_DISCUSSED).describe("Only what the visitor said; omit if they have not");

export const briefSchema = z.object({
  projectOverview: line(600),
  businessProblem: line(400),
  businessObjectives: list(1, 6),
  targetUsers: stated,
  platforms: stated,
  functionalRequirements: list(1, 10),
  integrations: stated,
  aiRequirements: stated,
  expectedScale: stated,
  securityRequirements: stated,
  technicalConstraints: stated,
  timelineExpectations: stated,
  existingSystems: stated,
  technicalDirection: line(600),
  highLevelArchitecture: list(1, 8),
  engineeringChallenges: list(1, 6),
  risks: list(1, 6),
  questionsToClarify: list(1, 8),
  suggestedNextSteps: list(1, 5),
});

export const createDiscoveryBrief = tool({
  description: "Present a structured preliminary discovery brief. Use only once the visitor has described at least the business problem, the users and the main features. The visitor sees it as a card. Keep every entry short.",
  inputSchema: briefSchema,
  strict: false,
  execute: async (brief) => ({ kind: "discovery-brief" as const, notice: BRIEF_NOTICE, ...brief, contact: "/contact" }),
});
