// An unsent contact inquiry, handed from the assistant to the contact form within one browser tab.
import { budgets, projectTypes, timelines } from "./contact-validation.ts";

export type InquiryDraft = { projectType: string; message: string; company?: string; budget?: string; timeline?: string };

export const DRAFT_KEY = "rohail:inquiry-draft";
const CHANGED = "rohail:inquiry-draft-changed";

/** Storage is editable by anyone with the page, so only known values survive. */
export function parseDraft(raw: string | null): InquiryDraft | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Record<string, unknown>;
    const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
    const option = (v: unknown, allowed: string[]) => (typeof v === "string" && allowed.includes(v) ? v : undefined);
    const projectType = option(d.projectType, projectTypes);
    const message = text(d.message, 4000);
    if (!projectType || !message) return null;
    return { projectType, message, company: text(d.company, 120), budget: option(d.budget, budgets), timeline: option(d.timeline, timelines) };
  } catch {
    return null;
  }
}

export function readDraft(): string | null {
  try {
    return sessionStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

/** Call only when the visitor asks to review the draft. */
export function writeDraft(draft: InquiryDraft | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGED));
}

export function subscribeDraft(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}
