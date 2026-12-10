// End-to-end smoke journeys. Usage:
//   npm run build && npm start &            # serve on :3000 (or set BASE_URL)
// Runs directly on Node 22.18+ (built-in type stripping).
//   CHROME_PATH="/path/to/chrome" npm run test:e2e
import puppeteer, { type Page } from "puppeteer-core";
import { labProjects, productionProjects } from "../src/data/projects.ts";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const results: { name: string; pass: boolean; extra: string }[] = [];
const ok = (name: string, cond: unknown, extra = "") => { results.push({ name, pass: !!cond, extra }); console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
const errors: string[] = [];
async function newPage(w = 1440, h = 900, mobile = false): Promise<Page> {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  p.on("pageerror", (e) => errors.push("pageerror: " + (e instanceof Error ? e.message : String(e))));
  p.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push("console: " + m.text()));
  return p;
}
const eff = () => { const f = (e: Element) => { let o = 1; for (let n: Element | null = e; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o; };
  return [...document.querySelectorAll("main h1,main h2,main h3,main p,main li,main a,main button")].filter((e) => f(e) < 0.99).length; };

try {
  // 1-4: journey Home -> Work -> case study -> About -> Contact
  let p = await newPage();
  const res = await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  ok("home loads 200", res?.status() === 200);
  ok("home has single h1", (await p.$$eval("h1", (h) => h.length)) === 1);
  const off = (await p.evaluate(async () => (await fetch("/api/assistant", { method: "POST" })).status)) === 404;
  ok("assistant launcher matches the endpoint's feature flag", off !== Boolean(await p.$("[data-assistant-launcher]")));
  // Wide screens load the 3D scene; it must survive the content security policy.
  ok("hero 3D scene starts under the security policy", await p.waitForSelector("canvas", { timeout: 15000 }).then(() => true, () => false));
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle0" }), p.click('a[href="/work"]')]);
  ok("navigate to /work", new URL(p.url()).pathname === "/work");
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle0" }), p.click(`main a[href="/work/${labProjects[0].slug}"]`)]);
  ok("open a case study", /^\/work\/.+/.test(new URL(p.url()).pathname), new URL(p.url()).pathname);
  ok("case study labelled concept", (await p.content()).includes("Concept / Architecture study"));
  const chapters = await p.$$eval("article section h2", (h) => h.map((x) => x.textContent ?? ""));
  ok("case study tells the full story", ["context", "challenge", "Trade-offs", "Security"].every((k) => chapters.some((c) => c.includes(k))));
  ok("lab study claims no results or lessons", !chapters.some((c) => /results|learned/i.test(c)));
  await p.goto(BASE + "/work", { waitUntil: "networkidle0" });
  const groups = await p.$$eval("main h2", (h) => h.map((x) => x.textContent ?? ""));
  ok("labs shown, production section only when there is real work", groups.some((g) => /engineering labs/i.test(g)) && groups.some((g) => /production/i.test(g)) === productionProjects.length > 0);
  // Category filters offer only categories in use, and their counts match what they show.
  const filter = '[aria-label="Filter work by category"] button';
  const chips = await p.$$eval(filter, (b) => b.map((x) => (x.textContent ?? "").trim()));
  let matching = true;
  for (let i = 0; i < chips.length; i++) {
    await (await p.$$(filter))[i].click();
    await wait(200);
    const shown = await p.$$eval('main li > a[href^="/work/"]', (a) => a.length);
    matching &&= shown > 0 && chips[i].endsWith(` ${shown}`);
  }
  ok("category filters show what they count, none empty", chips.length > 1 && matching, chips.join(" | "));
  await p.goto(BASE + "/about", { waitUntil: "networkidle0" });
  ok("about renders h1", /ownership/i.test(await p.$eval("h1", (h) => h.textContent ?? "")));
  await p.goto(BASE + "/contact", { waitUntil: "networkidle0" });
  ok("contact renders form", !!(await p.$("form")));

  // 5-6: invalid form submission
  await p.click('form button[type="submit"]');
  await wait(300);
  const alerts = await p.$$eval("[role=alert]", (a) => a.length);
  ok("invalid submit shows 6 errors", alerts === 6, "alerts=" + alerts);
  ok("focus moves to first invalid field", (await p.evaluate(() => document.activeElement?.id)) === "name");

  // 7: server rejects invalid payload
  const status = await p.evaluate(async () => (await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "", email: "x" }) })).status);
  ok("API rejects invalid payload (422)", status === 422, "status=" + status);

  // 8: mobile navigation
  const m = await newPage(390, 800, true);
  await m.goto(BASE + "/", { waitUntil: "networkidle0" });
  await m.click("button[aria-controls=mobile-menu]");
  await wait(250);
  ok("mobile menu opens", !!(await m.$("#mobile-menu")));
  await Promise.all([m.waitForNavigation({ waitUntil: "networkidle0" }), m.click('#mobile-menu a[href="/work"]')]);
  ok("mobile menu navigates and closes", new URL(m.url()).pathname === "/work" && !(await m.$("#mobile-menu")));
  await m.keyboard.press("Escape");

  // Assistant inquiry draft: prefills, never sends, ignores unknown values, can be cleared
  p = await newPage();
  const sent: string[] = [];
  p.on("request", (r) => r.url().includes("/api/contact") && sent.push(r.method()));
  await p.goto(BASE + "/contact", { waitUntil: "networkidle0" });
  const message = "Drafted: we need an internal tool to route support requests to the right team.";
  await p.evaluate((m) => sessionStorage.setItem("rohail:inquiry-draft", JSON.stringify({ projectType: "AI agent / automation", message: m, budget: "one million", name: "Mallory", email: "m@example.com" })), message);
  await p.reload({ waitUntil: "networkidle0" });
  // Read what the form would submit: the dropdowns keep their value in a hidden native select.
  const filled = () => p.evaluate(() => { const data = new FormData(document.querySelector("form")!); return Object.fromEntries(["name", "email", "projectType", "budget", "message"].map((n) => [n, String(data.get(n) ?? "")])); });
  const f1 = await filled();
  ok("assistant draft prefills the form", f1.projectType === "AI agent / automation" && f1.message === message);
  ok("draft cannot set name, email or unknown options", !f1.name && !f1.email && !f1.budget, JSON.stringify(f1));
  ok("draft is labelled and nothing is sent", (await p.content()).includes("Nothing has been sent") && sent.length === 0);
  await p.type("#name", "Real Visitor");
  const clear = await p.$$("form button[type=button]");
  await clear[0].click();
  await wait(200);
  const f2 = await filled();
  ok("clearing the draft keeps what the visitor typed", !f2.message && !f2.projectType && f2.name === "Real Visitor" && (await p.evaluate(() => sessionStorage.length)) === 0, JSON.stringify(f2));
  await p.close();

  // Dropdowns: keyboard choice, and the chosen values are what gets submitted.
  p = await newPage();
  await p.goto(BASE + "/contact", { waitUntil: "networkidle0" });
  let body = "";
  await p.setRequestInterception(true);
  p.on("request", (r) => {
    if (!r.url().includes("/api/contact")) return void r.continue();
    body = r.postData() ?? "";
    void r.respond({ status: 200, contentType: "application/json", body: "{}" });
  });
  await p.type("#name", "Test Visitor");
  await p.type("#email", "visitor@example.com");
  for (const id of ["projectType", "budget", "timeline"]) {
    await p.focus(`#${id}`);
    await p.keyboard.press("Enter");
    await p.waitForSelector("[role=option]");
    await p.keyboard.press("ArrowDown");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => !document.querySelector("[role=option]"));
    await wait(100);
  }
  await p.type("#message", "A message long enough to pass the check on this form.");
  await p.click('form button[type="submit"]');
  await wait(800);
  const posted = JSON.parse(body || "{}") as Record<string, string>;
  ok("dropdowns work by keyboard and submit their choices", Boolean(posted.projectType && posted.budget && posted.timeline), body);
  await p.close();

  // 9: all internal links resolve; sitemap/robots
  p = await newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  const links = await p.$$eval("a[href]", (a) => [...new Set(a.map((x) => x.getAttribute("href") ?? ""))].filter((h) => h.startsWith("/")));
  const codes = await p.evaluate(async (ls) => Promise.all(ls.map(async (l) => [l, (await fetch(l)).status])), links);
  ok("all internal links return 200", codes.every(([, c]) => c === 200), codes.filter(([, c]) => c !== 200).join(";"));
  const sm = await p.evaluate(async () => (await fetch("/sitemap.xml")).status + "/" + (await fetch("/robots.txt")).status);
  ok("sitemap and robots resolve", sm === "200/200", sm);
  ok("unknown route returns 404", (await p.evaluate(async () => (await fetch("/definitely-missing")).status)) === 404);

  // 10: nothing hidden after scroll, no horizontal overflow at key widths
  for (const w of [1440, 768, 390, 320]) {
    const q = await newPage(w, 900, w < 700);
    for (const r of ["/", "/work", "/about", "/contact"]) {
      await q.goto(BASE + r, { waitUntil: "networkidle0" });
      const H = await q.evaluate(() => document.documentElement.scrollHeight);
      await q.mouse.move(w / 2, 400);
      for (let y = 0; y < H + 600; y += 700) { await q.mouse.wheel({ deltaY: 700 }); await wait(40); }
      await wait(1200);
      const hidden = await q.evaluate(eff);
      const over = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (hidden || over > 0) ok(`${r} @${w} visible & no overflow`, false, `hidden=${hidden} overflow=${over}`);
    }
    ok(`reveal + overflow sweep @${w}`, !results.some((x) => !x.pass && x.name.endsWith(`@${w} visible & no overflow`)));
    await q.close();
  }
  ok("no runtime page/console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
