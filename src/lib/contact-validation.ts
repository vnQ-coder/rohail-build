export const projectTypes = ["AI agent / automation", "Web platform", "Mobile app", "Backend / architecture", "Cloud / DevOps", "Full product build", "Other"];
export const budgets = ["$3,000 – $5,000", "$5,000 – $10,000", "$10,000+", "Not sure yet"];
export const timelines = ["ASAP", "1 – 3 months", "3 – 6 months", "Flexible"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type ContactValues = { name: string; email: string; company: string; projectType: string; budget: string; timeline: string; message: string };
export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

// Shared by client (UX) and server (authority).
export function validate(input: unknown) {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const v: ContactValues = {
    name: String(raw.name ?? "").trim(),
    email: String(raw.email ?? "").trim(),
    company: String(raw.company ?? "").trim(),
    projectType: String(raw.projectType ?? ""),
    budget: String(raw.budget ?? ""),
    timeline: String(raw.timeline ?? ""),
    message: String(raw.message ?? "").trim(),
  };
  const errors: ContactErrors = {};
  if (v.name.length < 2 || v.name.length > 100) errors.name = "Please enter your name.";
  if (!EMAIL.test(v.email) || v.email.length > 200) errors.email = "Please enter a valid email address.";
  if (v.company.length > 120) errors.company = "Company name is too long.";
  if (!projectTypes.includes(v.projectType)) errors.projectType = "Please choose a project type.";
  if (!budgets.includes(v.budget)) errors.budget = "Please choose a budget range.";
  if (!timelines.includes(v.timeline)) errors.timeline = "Please choose a timeline.";
  if (v.message.length < 30) errors.message = "Please describe your project in at least 30 characters.";
  if (v.message.length > 4000) errors.message = "Description is too long (max 4000 characters).";
  return { values: v, errors, ok: Object.keys(errors).length === 0 };
}
