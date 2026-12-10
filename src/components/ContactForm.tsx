"use client";
import { useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { assistant } from "@/data/assistant";
import { validate, projectTypes, budgets, timelines, type ContactErrors, type ContactField } from "@/lib/contact-validation";
import { parseDraft, readDraft, subscribeDraft, writeDraft } from "@/lib/inquiry-draft";

const field = `${fieldClass} placeholder:text-muted/85`;

type FieldProps = { label: string; name: ContactField; error?: string; required?: boolean; children: ReactNode };

function Field({ label, name, error, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-mono text-xs uppercase tracking-label text-muted">{label}{required && <span className="text-lime"> *</span>}</label>
      {children}
      {error && <p id={`${name}-err`} role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [serverMsg, setServerMsg] = useState("");
  // An assistant draft only prefills fields. The visitor still completes and sends the form.
  const raw = useSyncExternalStore(subscribeDraft, readDraft, () => null);
  const draft = parseDraft(raw);
  const version = draft ? raw : "empty";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const { ok, errors: errs } = validate(data);
    setErrors(errs);
    if (!ok) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }
    setState("loading");
    setServerMsg("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json: { message?: string; errors?: ContactErrors } = await res.json().catch(() => ({}));
      if (res.ok) {
        setState("success");
        writeDraft(null);
        return;
      }
      if (json.errors) setErrors(json.errors);
      setServerMsg(json.message || "Something went wrong. Please try again.");
      setState("error");
    } catch {
      setServerMsg("Network error. Please check your connection and try again.");
      setState("error");
    }
  }

  if (state === "success") {
    return (
      <div role="status" className="rounded-2xl border border-success/40 bg-graphite p-10">
        <CheckCircle2 className="text-success" size={36} aria-hidden />
        <h2 className="mt-6 font-display text-3xl font-bold uppercase">Message sent</h2>
        <p className="mt-3 text-muted">Thank you. Your inquiry has been sent.</p>
      </div>
    );
  }

  const bind = (n: ContactField) => ({ id: n, name: n, "aria-invalid": !!errors[n], "aria-describedby": errors[n] ? `${n}-err` : undefined });
  const busy = state === "loading";

  // The name goes on the root, which submits a hidden native select; the rest goes on the visible button.
  const choice = (n: "projectType" | "budget" | "timeline", options: string[]) => {
    const { name, ...trigger } = bind(n);
    return (
      <Select key={version} name={name} defaultValue={draft?.[n] || undefined}>
        <SelectTrigger {...trigger} aria-required><SelectValue placeholder="Select…" /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="@container space-y-6" aria-busy={busy}>
      {draft && (
        <div role="status" className="rounded-lg border border-lime/40 bg-graphite p-4 text-sm text-muted">
          <p><span className="text-ink">Drafted with {assistant.name} from your conversation.</span> Nothing has been sent. Check every field, add your name and email, then send it yourself.</p>
          <button type="button" onClick={() => writeDraft(null)} className="mt-3 min-h-11 font-mono text-eyebrow uppercase tracking-eyebrow text-lime">Clear draft</button>
        </div>
      )}
      <div className="grid gap-6 @md:grid-cols-2">
        <Field label="Name" name="name" error={errors.name} required><input {...bind("name")} autoComplete="name" className={field} /></Field>
        <Field label="Email" name="email" error={errors.email} required><input {...bind("email")} type="email" autoComplete="email" className={field} /></Field>
      </div>
      <Field label="Company" name="company" error={errors.company}><input key={version} {...bind("company")} defaultValue={draft?.company ?? ""} autoComplete="organization" className={field} /></Field>
      <div className="grid gap-6 @md:grid-cols-2">
        <Field label="Project type" name="projectType" error={errors.projectType} required>{choice("projectType", projectTypes)}</Field>
        <Field label="Budget" name="budget" error={errors.budget} required>{choice("budget", budgets)}</Field>
      </div>
      <Field label="Timeline" name="timeline" error={errors.timeline} required>{choice("timeline", timelines)}</Field>
      <Field label="Project description" name="message" error={errors.message} required>
        <textarea key={version} {...bind("message")} defaultValue={draft?.message ?? ""} rows={6} placeholder="What are you building, and what does success look like?" className={field} />
      </Field>
      {/* Honeypot: hidden from users, bots tend to fill it */}
      <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {state === "error" && <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 p-4 text-sm text-danger-soft">{serverMsg}</p>}
      <Button type="submit" disabled={busy} arrow={!busy} className="w-full disabled:opacity-60 sm:w-auto">
        {busy ? (<><Loader2 className="animate-spin" size={16} aria-hidden /> Sending…</>) : "Send inquiry"}
      </Button>
    </form>
  );
}
