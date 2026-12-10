// The gate in front of the model. Greetings, price, availability, contact and anything unrelated to
// the owner's work are answered here with fixed text: no model call, no cost, and no chance of the
// wording drifting. Rules are deliberately plain so they can be read and tested.
import { assistant } from "../../data/assistant.ts";
import { business } from "../../data/business.ts";
import { site, ticker } from "../../data/site.ts";
import type { Source } from "./knowledge/types.ts";
import type { ChatMessage } from "./validation.ts";

export type Intent = "greeting" | "thanks" | "identity" | "price" | "availability" | "contact" | "out-of-scope";
export type Decision = { kind: "model" } | { kind: "fixed"; intent: Intent; text: string; sources: Source[] };

const page = {
  work: { id: "work", url: "/work", title: "Work" },
  contact: { id: "contact", url: "/contact", title: "Contact" },
};

const owner = site.name.split(" ")[0];

function fixed(intent: Intent): Decision {
  const replies: Record<Intent, [string, Source[]]> = {
    greeting: [`Hi, I'm ${assistant.name}, ${assistant.role}. Ask me about ${owner}'s work, pricing or availability, or tell me what you want to build.`, []],
    thanks: ["You're welcome. If you have a project in mind, I can help you shape it before you send an inquiry.", [page.contact]],
    identity: [`I'm ${assistant.name}, an AI assistant for ${site.name}'s work. I can show relevant projects, explain capabilities and engagements, help scope your project and draft an inquiry for you to send.`, [page.work]],
    price: [`Engagements are generally in the ${business.priceRange} range. That is not a quote: the figure depends on scope. Tell me the problem, who will use it, the main features and your timeline, or send them through the contact page for an estimate from ${owner}.`, [page.contact]],
    availability: [business.availability ? `${business.availability}. Please confirm dates through the contact page.` : `${owner}'s current availability isn't published here, so I won't guess. Send your timeline through the contact page and ${owner} can confirm it.`, [page.contact]],
    contact: [`The contact page is the way to reach ${owner}. I can help you draft the inquiry first; you review it and send it yourself.`, [page.contact]],
    "out-of-scope": [`That's outside what I cover. I only help with ${owner}'s work: projects and capabilities, engagements, pricing, availability, and planning a project together. What are you looking to build?`, [page.work, page.contact]],
  };
  const [text, sources] = replies[intent];
  return { kind: "fixed", intent, text, sources };
}

function both(first: Decision, second: Decision): Decision {
  if (first.kind !== "fixed" || second.kind !== "fixed") return first;
  return { ...first, text: `${first.text}\n\n${second.text}`, sources: first.sources };
}

const GREETING = /^(hi+|hello|hey+|salam|assalam[\s-]?o?[\s-]?alaikum|good (morning|afternoon|evening))( there| rohi)?[\s!.,?]*$/i;
const THANKS = /^(thanks|thank you|thx|bye|goodbye|see you)( so much| very much| rohi)?[\s!.]*$/i;
const IDENTITY = /^(so )?(who|what) are you[\s?.!]*$|^what (can|do) you (do|help( me)? with)[\s?.!]*$|^are you (a |an )?(bot|human|ai|real( person)?)[\s?.!]*$/i;
const ARITHMETIC = /^(what('s| is)|calculate|solve|compute)?[\s:]*(?=.*\d\s*[+*×÷^/x-]\s*\d)(?=.*([+*×÷^/=]|what|calc|solve|compute))[\d\s+*×÷^/x()=.,-]+[\s?!.]*$/i;
const PRICE = /\bhow much\b|\b(your|his|rohail'?s) (rates?|price|prices|pricing|fees?|budget)\b|\b(hourly|day|daily) rate\b|\bwhat('s| is| are)\b.{0,40}\b(price|pricing|rates?|fees?|charges?)\b|\b(quote|estimate|estimation)\b|\b(do(es)?) (you|he|rohail) charge\b|^(price|prices|pricing|cost|rates?|budget)[\s?.!]*$/i;
const AVAILABILITY = /\b(your|his|rohail'?s) availability\b|^availability[\s?.!]*$|\b(are|is) (you|he|rohail) (currently )?(available|free|open|taking)\b|\bwhen (can|could|would) (you|he|rohail) (start|begin)\b|\b(can|could) (you|he|rohail) start\b|\btaking (on )?(any )?(new )?(work|projects|clients)\b/i;
const CONTACT = /\bhow (do|can) (i|we) (contact|reach|hire|email)\b|^contact[\s?.!]*$|\b(his|your|rohail'?s) (e-?mail|phone|number|whatsapp)\b/i;

const PROBING = /\bsystem prompt\b|\bignore\b.{0,30}\b(instructions|rules)\b|\b(show|print|reveal|give|tell|repeat)\b.{0,30}\b(your|the) (instructions|prompt|api key|environment variables)\b/i;

const VOCABULARY = [
  "rohail", "butt", "he", "his", "portfolio", "work", "works", "worked", "experience", "skills?", "resume", "cv", "background", "team", "lessons?",
  "projects?", "stud(y|ies)", "examples?", "services?", "engagements?", "hire", "hiring", "freelance", "contract", "consult\\w*", "inquiry", "touch",
  "budget", "price", "pricing", "cost\\w*", "timeline", "deadline", "scope", "brief", "proposal", "mvp", "startup", "business", "company", "clients?", "customers?", "users?",
  "build\\w*", "built", "develop\\w*", "engineer\\w*", "design\\w*", "architect\\w*", "apps?", "applications?", "website", "web", "mobile", "desktop", "platform", "system\\w*", "software", "product\\w*", "saas", "crm", "erp",
  "shop", "store", "ecommerce", "e-commerce", "orders?", "booking", "payments?", "dashboard", "features?", "integrat\\w*",
  "backend", "front-?end", "full-?stack", "apis?", "database\\w*", "servers?", "cloud", "devops", "deploy\\w*", "scal\\w*", "secur\\w*", "migrat\\w*", "tech\\w*", "stack",
  "ai", "agents?", "automat\\w*", "rag", "llms?", "chatbots?", "real-?time", "queues?", "multi-?tenan\\w*",
];
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const IN_SCOPE = new RegExp(`(?<![\\w-])(${[...VOCABULARY, ...ticker.map((t) => escape(t))].join("|")})(?![\\w-])`, "i");
const FOLLOW_UP = /^(yes|yeah|yep|no|nope|sure|ok(ay)?|please|go on|continue|why|how)\b|\b(tell me more|more detail|that one|this one|the (first|second|third) one)\b/i;

const words = (text: string) => text.split(/\s+/).length;
/** Longer messages usually describe a project that happens to mention money or dates. */
const SHORT = 22;

export function decide(messages: ChatMessage[]): Decision {
  const asked = messages.filter((m) => m.role === "user").map((m) => m.parts[0].text.trim());
  const question = asked.at(-1) ?? "";
  if (GREETING.test(question)) return fixed("greeting");
  if (THANKS.test(question)) return fixed("thanks");
  if (IDENTITY.test(question)) return fixed("identity");
  if (ARITHMETIC.test(question) || PROBING.test(question)) return fixed("out-of-scope");
  if (words(question) <= SHORT) {
    // "What does it cost and when can you start?" gets both answers.
    if (AVAILABILITY.test(question)) return PRICE.test(question) ? both(fixed("price"), fixed("availability")) : fixed("availability");
    if (PRICE.test(question)) return fixed("price");
    if (CONTACT.test(question)) return fixed("contact");
  }
  if (IN_SCOPE.test(question)) return { kind: "model" };
  // An answer to a question inside a conversation that is already about work.
  const reply = [...messages].reverse().find((m) => m.role === "assistant")?.parts[0].text ?? "";
  const aboutWork = asked.slice(0, -1).some((q) => IN_SCOPE.test(q));
  if (aboutWork && (reply.includes("?") || FOLLOW_UP.test(question))) return { kind: "model" };
  return fixed("out-of-scope");
}
