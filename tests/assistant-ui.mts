// Browser checks of the assistant panel against a stand-in model. Builds with the assistant
// enabled, so run `npm run build` again afterwards to restore a normal local build.
// SHOTS=/some/dir saves screenshots.
import { execFileSync, spawn } from "node:child_process";
import puppeteer, { type Page } from "puppeteer-core";
import { bundleLeaks } from "./bundle-scan.mts";
import { createFakeOpenAI } from "./fake-openai.mts";

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3144;
const BASE = `http://localhost:${PORT}`;
const KEY = "sk-test-not-a-real-key";
const fake = createFakeOpenAI(KEY);
const env = {
  ...process.env,
  DATABASE_URL: "",
  POSTGRES_URL: "",
  AI_ALLOW_LOCAL_DB: "true",
  AI_LOCAL_DB_DIR: "memory://",
  OPENAI_EMBEDDING_MODEL: "off",
  AI_ASSISTANT_ENABLED: "true", OPENAI_API_KEY: KEY, OPENAI_MODEL: "gpt-6-luna", OPENAI_REASONING_EFFORT: "low",
  OPENAI_BASE_URL: `http://127.0.0.1:${await fake.listen()}/v1`,
  AI_ALLOW_MEMORY_LIMITER: "true", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", KV_REST_API_URL: "", KV_REST_API_TOKEN: "", VERCEL: "",
};
execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { env, stdio: ["ignore", "ignore", "inherit"] });
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env });
await new Promise<void>((done) => server.stdout.on("data", (c) => String(c).includes("Ready") && done()));

const results: boolean[] = [];
const ok = (name: string, cond: unknown, extra = "") => {
  results.push(Boolean(cond));
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${!cond && extra ? "  — " + extra : ""}`);
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const errors: string[] = [];
let visitor = 0;
async function newPage(width = 1280, height = 800, mobile = false): Promise<Page> {
  const p = await browser.newPage();
  await p.setViewport({ width, height, isMobile: mobile, hasTouch: mobile });
  // A fresh rate-limit identity per page.
  await p.setExtraHTTPHeaders({ "x-real-ip": `203.0.113.${++visitor}` });
  p.on("pageerror", (e) => errors.push(e instanceof Error ? e.message : String(e)));
  p.on("console", (m) => m.type() === "error" && !/Failed to load resource|status of (4|5)\d\d/.test(m.text()) && errors.push(m.text()));
  p.on("dialog", (d) => { errors.push("unexpected alert"); void d.dismiss(); });
  return p;
}
const shot = async (p: Page, name: string) => {
  if (!process.env.SHOTS) return;
  await wait(900);
  await p.screenshot({ path: `${process.env.SHOTS}/${name}.png` as `${string}.png` });
};
const panelText = (p: Page) => p.$eval("dialog", (d) => (d as HTMLElement).innerText);
const sees = (p: Page, text: string, timeout = 8000) =>
  p.waitForFunction((t) => (document.querySelector("dialog") as HTMLElement | null)?.innerText.toLowerCase().includes(t.toLowerCase()), { timeout }, text).then(() => true, () => false);
const idle = (p: Page) => p.waitForSelector('button[aria-label="Send message"]', { timeout: 15000 });
const say = async (p: Page, text: string) => {
  await idle(p);
  await p.type("#assistant-input", text);
  await p.keyboard.press("Enter");
};
const openPanel = async (p: Page) => {
  await p.click("[data-assistant-launcher]");
  await p.waitForSelector("dialog[open] #assistant-input");
  await wait(300);
};
const click = (p: Page, label: string) =>
  p.evaluate((t) => ([...document.querySelectorAll("dialog button, dialog a")].find((e) => e.textContent?.trim().toLowerCase().startsWith(t.toLowerCase())) as HTMLElement).click(), label);
const overflow = (p: Page) =>
  p.evaluate(() => {
    const d = document.querySelector("dialog")!;
    const edge = d.getBoundingClientRect().right + 1;
    return [...d.querySelectorAll("*")].filter((e) => !e.closest("pre, .sr-only") && e.getBoundingClientRect().right > edge).map((e) => e.tagName + "." + e.className).slice(0, 3);
  });

try {
  const leaks = bundleLeaks([KEY]);
  ok("client bundle with the panel holds no secrets or server instructions", !leaks.length, leaks.join(", "));
  let p = await newPage();
  const chunks: string[] = [];
  p.on("response", (r) => r.url().endsWith(".js") && chunks.push(r.url()));
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  ok("launcher is offered and the panel is not loaded yet", (await p.$("[data-assistant-launcher]")) && !(await p.$("dialog")));
  const before = chunks.length;
  await openPanel(p);
  ok("chat code downloads only on first open", chunks.length > before);
  ok("opening message and four suggestions", (await sees(p, "I'm Rohi, Rohail's AI engineering assistant")) && (await p.$$eval('dialog ul[aria-label="Suggested questions"] button', (b) => b.length)) === 4);
  ok("focus starts in the message field", await p.evaluate(() => document.activeElement?.id === "assistant-input"));
  ok("privacy notice shown", await sees(p, "Chats are saved for 90 days"));
  await shot(p, "1-welcome");
  const outside = await p.evaluate(async () => {
    (document.querySelector("header a") as HTMLElement).focus();
    return document.activeElement?.closest("dialog") !== null;
  });
  ok("page behind the panel cannot take focus", outside);
  await p.keyboard.press("Escape");
  await wait(300);
  ok("Escape closes and focus returns to the launcher", await p.evaluate(() => !document.querySelector("dialog[open]") && document.activeElement?.hasAttribute("data-assistant-launcher")));
  ok("page scroll restored", await p.evaluate(() => document.body.style.overflow === ""));

  await openPanel(p);
  await say(p, "think slowly about my project");
  await p.waitForSelector('button[aria-label="Stop generating"]');
  ok("thinking indicator animates while waiting", (await sees(p, "Thinking…", 3000)) && (await p.$$eval("dialog *", (all) => all.some((e) => getComputedStyle(e).animationName === "blink"))));
  await shot(p, "0-thinking");
  await idle(p);
  await p.click('button[aria-label="Clear conversation"]');
  await say(p, "Give me markdown about his work");
  ok("reply streams in", await sees(p, "short answer"));
  await idle(p);
  ok("formatting renders without raw HTML or model links", await p.evaluate(() => {
    const d = document.querySelector("dialog")!;
    return !!d.querySelector("li code") && !!d.querySelector("strong") && !d.querySelector("img") && !d.querySelector('a[href*="elsewhere"]');
  }));

  ok("a link to one of this site's pages reads as a link, also to screen readers", await p.evaluate(() => {
    const d = document.querySelector("dialog")!;
    return d.querySelector('li p a[href="/contact"]')?.textContent === "contact" && !d.querySelector("[role=status]")!.textContent!.includes("](");
  }));

  await browser.defaultBrowserContext().overridePermissions(BASE, ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]);
  await click(p, "Copy reply");
  ok("copy puts the reply on the clipboard", (await sees(p, "Copied")) && (await p.evaluate(() => navigator.clipboard.readText())).includes("stand-in model"));

  await say(p, "Show me the AI engineering projects.");
  ok("project cards appear with activity", (await sees(p, "Reviewed relevant projects")) && (await sees(p, "Concept study")));
  await idle(p);
  ok("related pages are listed", await sees(p, "Related pages"));
  await shot(p, "2-projects");
  const sent = fake.state.calls.at(-1)!;
  ok("history sent upstream carries text only", !JSON.stringify(sent.body.input).includes("source-url"));

  await Promise.all([
    p.waitForFunction(() => location.pathname === "/work/ai-business-automation-platform", { timeout: 8000 }),
    p.click('dialog ul[aria-label="Matching projects"] a'),
  ]);
  await wait(300);
  ok("a project card opens its page and closes the panel", !(await p.$("dialog[open]")));
  await openPanel(p);
  ok("conversation survives page navigation", (await panelText(p)).includes("short answer"));

  await p.click('button[aria-label="Clear conversation"]');
  await wait(200);
  ok("clear empties the conversation", !(await panelText(p)).includes("short answer") && !!(await p.$('ul[aria-label="Suggested questions"]')));

  await say(p, "How would you architect my product?");
  ok("proposal card is labelled hypothetical", (await sees(p, "Hypothetical proposal")) && (await sees(p, "Trade-offs")));
  await idle(p);
  await shot(p, "3-proposal");
  await say(p, "Help me scope a software project.");
  ok("discovery brief is labelled preliminary", (await sees(p, "Preliminary brief")) && (await sees(p, "Not discussed yet")));
  await idle(p);
  ok("no sideways overflow with cards", !(await overflow(p)).length, String(await overflow(p)));

  const contact: string[] = [];
  p.on("request", (r) => r.url().includes("/api/contact") && contact.push(r.method()));
  await say(p, "I want to get in touch");
  ok("inquiry draft says it is not sent", await sees(p, "Draft, not sent"));
  await idle(p);
  await shot(p, "4-inquiry");
  await click(p, "Review in contact form");
  await p.waitForFunction(() => location.pathname === "/contact" && (document.getElementById("message") as HTMLTextAreaElement | null)?.value.includes("clinics"), { timeout: 8000 });
  ok("review opens the prefilled form without sending", !(await p.$("dialog[open]")) && contact.length === 0);

  await openPanel(p);
  await p.click('button[aria-label="Clear conversation"]');
  await say(p, "answer slowly about my project");
  await sees(p, "Part 3");
  ok("activity shown while writing", await sees(p, "Composing the response", 3000));
  await p.click('button[aria-label="Stop generating"]');
  await wait(400);
  const stoppedAt = await panelText(p);
  await wait(1000);
  ok("stop halts the reply and offers retry", stoppedAt.includes("Reply stopped.") && stoppedAt === (await panelText(p)) && !stoppedAt.includes("Part 40"));
  fake.state.slowChunks = 3;
  await click(p, "Retry");
  await idle(p);
  ok("retry produces a fresh full reply", (await sees(p, "Part 3")) && !(await panelText(p)).includes("Reply stopped."));

  await say(p, "please fail on my project");
  ok("failure shows our message only", (await sees(p, "could not complete that reply")) && !(await panelText(p)).includes("Incorrect API key"));
  await shot(p, "5-error");

  await p.setOfflineMode(true);
  await click(p, "Retry");
  ok("offline is explained", await sees(p, "Check your connection"));
  await p.setOfflineMode(false);

  await p.click('button[aria-label="Clear conversation"]');
  for (let i = 0; i < 11; i++) {
    await say(p, `question number ${i} about my app`);
    await wait(150);
    await idle(p);
  }
  ok("rate limit is explained in words", await sees(p, "wait a few minutes"));
  await p.close();

  for (const [w, h] of [[375, 740], [320, 640]]) {
    p = await newPage(w, h, true);
    await p.goto(BASE + "/", { waitUntil: "networkidle0" });
    await wait(1200);
    await shot(p, `6-home-${w}`);
    const covered = await p.evaluate(() => {
      const b = document.querySelector("[data-assistant-launcher]")!.getBoundingClientRect();
      return [...document.querySelectorAll("#main a, #main button")].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
      }).map((e) => e.textContent);
    });
    ok(`launcher covers no hero action at ${w}`, !covered.length, String(covered));
    await p.click("button[aria-controls=mobile-menu]");
    await wait(300);
    ok(`launcher is inert behind the mobile menu at ${w}`, await p.$eval("[data-assistant-launcher]", (e) => (e as HTMLElement).inert));
    await p.click("button[aria-controls=mobile-menu]");
    await wait(300);
    await openPanel(p);
    ok(`welcome opens at the top at ${w}`, await p.$eval('dialog [role="region"]', (e) => e.scrollTop === 0));
    ok(`panel fills the screen at ${w}`, await p.$eval("dialog", (d) => { const r = d.getBoundingClientRect(); return Math.round(r.width) === innerWidth && Math.round(r.height) === innerHeight; }));
    await shot(p, `7-welcome-${w}`);
    await click(p, "Help me scope");
    await sees(p, "Preliminary brief");
    await idle(p);
    ok(`no sideways overflow at ${w}`, !(await overflow(p)).length, String(await overflow(p)));
    ok(`input stays on screen at ${w}`, await p.$eval("#assistant-input", (e) => e.getBoundingClientRect().bottom <= innerHeight));
    await shot(p, `8-brief-${w}`);
    await p.click('button[aria-label="Close assistant"]');
    ok(`launcher sits in the header between logo and menu at ${w}`, await p.evaluate(() => {
      const b = (q: string) => document.querySelector(q)!.getBoundingClientRect();
      const [logo, launcher, menu, header] = [b("header nav > a"), b("[data-assistant-launcher]"), b("button[aria-controls=mobile-menu]"), b("header")];
      return launcher.left >= logo.right && launcher.right <= menu.left && launcher.bottom <= header.bottom && launcher.height >= 44;
    }));
    await p.close();
  }

  for (const [w, h] of [[768, 900], [836, 900], [1280, 720], [1440, 900]]) {
    p = await newPage(w, h);
    await p.goto(BASE + "/", { waitUntil: "networkidle0" });
    await wait(1200);
    await shot(p, `9-home-${w}`);
    const covered = await p.evaluate(() => {
      const b = document.querySelector("[data-assistant-launcher]")!.getBoundingClientRect();
      return [...document.querySelectorAll("#main a, #main button")].filter((e) => {
        const r = e.getBoundingClientRect();
        return r.top < innerHeight && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom;
      }).map((e) => e.textContent);
    });
    ok(`floating launcher covers no hero action at ${w}`, !covered.length, String(covered));
    await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await wait(700);
    ok(`floating launcher clears the footer at ${w}`, await p.evaluate(() => document.querySelector("footer")!.getBoundingClientRect().bottom <= document.querySelector("[data-assistant-launcher]")!.getBoundingClientRect().top));
    await p.close();
  }

  p = await newPage();
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await p.goto(BASE + "/about", { waitUntil: "networkidle0" });
  await openPanel(p);
  ok("reduced motion: no entrance animation", await p.$eval("dialog", (d) => getComputedStyle(d).animationName === "none" || parseFloat(getComputedStyle(d).animationDuration) < 0.01));
  ok("no unexpected page or console errors", !errors.filter((e) => !/ERR_INTERNET_DISCONNECTED/.test(e)).length, errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  server.kill();
  fake.close();
}
console.log(`\n${results.filter(Boolean).length}/${results.length} passed`);
process.exit(results.every(Boolean) ? 0 : 1);
