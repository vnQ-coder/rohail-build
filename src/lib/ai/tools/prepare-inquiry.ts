// Contact preparation. This sends nothing: the visitor reviews the draft and submits the form.
import { tool } from "ai";
import { z } from "zod";
import { budgets, projectTypes, timelines } from "../../contact-validation.ts";

export const INQUIRY_NOTICE = "Draft only. Nothing has been sent. Review it in the contact form, add your name and email, and press Send yourself.";

const choice = (values: string[]) => z.enum(values as [string, ...string[]]);

export const inquirySchema = z.object({
  projectType: choice(projectTypes),
  message: z.string().trim().min(30).max(3000).describe("Written from the visitor's point of view, using only what they said"),
  company: z.string().trim().max(120).optional(),
  budget: choice(budgets).optional().describe("Only if the visitor stated a budget"),
  timeline: choice(timelines).optional().describe("Only if the visitor stated a timeline"),
});

export const prepareInquiry = tool({
  description: "Prepare a draft contact inquiry when the visitor wants to get in touch. It does not send anything. Never include a name or email address.",
  inputSchema: inquirySchema,
  strict: false,
  execute: async (draft) => ({ kind: "inquiry-draft" as const, notice: INQUIRY_NOTICE, draft, contact: "/contact" }),
});
