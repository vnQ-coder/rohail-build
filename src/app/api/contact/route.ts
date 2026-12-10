import { Resend } from "resend";
import { validate } from "@/lib/contact-validation";
import { crossOrigin, readCapped, reply as json, visitorKey } from "@/lib/http";
import { memoryWindow, readUpstash, upstashWindow, type Check } from "@/lib/rate-limit";

export const runtime = "nodejs";

const BODY_BYTES = 16 * 1024;
const RULE = { name: "contact", requests: 5, ms: 10 * 60_000 };

const local = memoryWindow(RULE);
let shared: Check | undefined;

async function limit(key: string) {
  const credentials = readUpstash(process.env);
  if (!credentials) return local(key);
  try {
    return await (shared ??= upstashWindow(credentials, RULE))(key);
  } catch {
    // A limiter outage must not stop genuine inquiries.
    console.error("contact: shared limiter unavailable");
    return local(key);
  }
}

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => entities[c] ?? c);

export async function POST(req: Request) {
  if (crossOrigin(req)) return json(403, { message: "Request not allowed." });
  const verdict = await limit(visitorKey(req));
  if (!verdict.ok) return json(429, { message: "Too many requests. Please try again later." }, { "Retry-After": String(verdict.retryAfterSeconds) });

  if (!(req.headers.get("content-type") || "").includes("application/json")) return json(415, { message: "Invalid request." });
  let body: unknown;
  try {
    const raw = await readCapped(req, BODY_BYTES);
    if (raw === null) return json(413, { message: "That message is too large." });
    body = JSON.parse(raw);
  } catch {
    return json(400, { message: "Invalid request." });
  }

  // Honeypot: pretend success so bots learn nothing.
  if ((body as { website?: unknown } | null)?.website) return json(200, { ok: true });

  const { values: v, errors, ok } = validate(body);
  if (!ok) return json(422, { message: "Please correct the highlighted fields.", errors });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return json(503, { message: "The contact form isn't configured on this deployment yet, so your message was not sent." });
  }

  try {
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: v.email,
      subject: `New inquiry: ${v.projectType} — ${v.name}`.replace(/[\r\n]/g, " "),
      html: `<h2>New project inquiry</h2>
<p><b>Name:</b> ${esc(v.name)}<br><b>Email:</b> ${esc(v.email)}<br><b>Company:</b> ${esc(v.company || "—")}<br>
<b>Type:</b> ${esc(v.projectType)}<br><b>Budget:</b> ${esc(v.budget)}<br><b>Timeline:</b> ${esc(v.timeline)}</p>
<p style="white-space:pre-wrap">${esc(v.message)}</p>`,
      text: `${v.name} <${v.email}>\nCompany: ${v.company || "-"}\nType: ${v.projectType}\nBudget: ${v.budget}\nTimeline: ${v.timeline}\n\n${v.message}`,
    });
    if (error) throw new Error(error.name);
    return json(200, { ok: true });
  } catch (e) {
    // Provider error messages can echo addresses, so only the kind is logged.
    console.error("contact: send failed", e instanceof Error ? e.message : "unknown error");
    return json(502, { message: "We couldn't send your message right now. Please try again shortly." });
  }
}
