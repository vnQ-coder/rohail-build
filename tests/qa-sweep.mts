// Layout, accessibility and loading sweep of a production build, with a stand-in model.
// Needs `npm run build` first. The launcher appears only if that build had the assistant on.
// SHOTS=/some/dir saves screenshots. Timings are local lab readings, not field data or Lighthouse.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import puppeteer, { type Page } from "puppeteer-core";
import { projects } from "../src/data/projects.ts";
import { createFakeOpenAI } from "./fake-openai.mts";

const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 3152;
const BASE = `http://localhost:${PORT}`;
const KEY = "sk-test-not-a-real-key";
const WIDTHS = [320, 360, 375, 390, 414, 540, 640, 768, 836, 912, 1024, 1180, 1280, 1440, 1920];
const SHOT_WIDTHS = [320, 375, 768, 836, 1024, 1280, 1440];
const ROUTES = ["/", "/about", "/work", ...projects.map((p) => `/work/${p.slug}`), "/contact", "/privacy", "/missing-page"];
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8");

const fake = createFakeOpenAI(KEY);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: {
    ...process.env,
    AI_ASSISTANT_ENABLED: "true", OPENAI_API_KEY: KEY, OPENAI_MODEL: "gpt-6-luna",
    OPENAI_BASE_URL: `http://127.0.0.1:${await fake.listen()}/v1`,
    AI_ALLOW_MEMORY_LIMITER: "true", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "", KV_REST_API_URL: "", KV_REST_API_TOKEN: "", RESEND_API_KEY: "", VERCEL: "",
  },
});
await new Promise<void>((done, fail) => {
  server.stdout.on("data", (c) => String(c).includes("Ready") && done());
  server.once("exit", () => fail(new Error("server did not start")));
});

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const findings: string[] = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });

async function open(route: string, width: number, reduced = true): Promise<Page> {
  const p = await browser.newPage();
  await p.setViewport({ width, height: width < 768 ? 740 : 900, isMobile: width < 768, hasTouch: width < 768 });
  if (reduced) await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  p.on("pageerror", (e) => findings.push(`${route} ${width}: page error ${e instanceof Error ? e.message : e}`));
  p.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && findings.push(`${route} ${width}: console ${m.text()}`));
  await p.goto(BASE + route, { waitUntil: "networkidle0" });
  return p;
}

// Elements that stick out of the viewport and are not inside something that scrolls or clips them.
const overflow = (p: Page) =>
  p.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const contained = (e: Element) => {
      for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== "visible") return true;
      return false;
    };
    const out = [...document.querySelectorAll("body *")]
      .filter((e) => {
        const r = e.getBoundingClientRect();
        // Wholly off the left edge means deliberately hidden (the contact form's spam trap).
        return r.width > 0 && r.right > 0 && (r.right > width + 1 || r.left < -1) &&!contained(e) && getComputedStyle(e).visibility !== "hidden";
      })
      .slice(0, 3)
      .map((e) => `${e.tagName.toLowerCase()}.${String(e.getAttribute("class")).slice(0, 50)}`);
    return { page: document.documentElement.scrollWidth - width, out };
  });

// Text pressed against the left or right edge of a tinted or bordered box.
const flush = (p: Page) =>
  p.evaluate(() => {
    const clear = "rgba(0, 0, 0, 0)";
    const painted = (e: Element) => {
      const s = getComputedStyle(e);
      if (parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0) return true;
      let above = e.parentElement;
      while (above && getComputedStyle(above).backgroundColor === clear) above = above.parentElement;
      return s.backgroundColor !== clear && above !== null && getComputedStyle(above).backgroundColor !== s.backgroundColor;
    };
    const found = new Set<string>();
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = texts.nextNode(); node; node = texts.nextNode()) {
      const parent = node.parentElement!;
      if (!node.textContent!.trim() || !parent.checkVisibility({ visibilityProperty: true }) || parent.closest(".sr-only, [aria-hidden]")) continue;
      let box: Element | null = parent;
      while (box && box !== document.body && !painted(box)) box = box.parentElement;
      if (!box || box === document.body) continue;
      const outer = box.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || outer.width < 2) continue;
      const gap = Math.min(r.left - outer.left, outer.right - r.right);
      if (gap < 6) found.add(`"${node.textContent!.trim().slice(0, 30)}" ${Math.round(gap)}px inside ${box.tagName.toLowerCase()}.${String(box.getAttribute("class")).slice(0, 40)}`);
    }
    return [...found].slice(0, 4);
  });

async function audit(p: Page, where: string) {
  await p.addScriptTag({ content: axe }).catch(() => p.evaluate(axe));
  const violations = await p.evaluate(async () => {
    const run = (window as unknown as { axe: { run: (c: Document, o: unknown) => Promise<{ violations: { id: string; impact: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const r = await run.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] });
    return r.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes[0].target.join(" ")}`);
  });
  for (const v of violations) findings.push(`${where}: axe ${v}`);
}

const openPanel = async (p: Page) => {
  await p.click("[data-assistant-launcher]");
  await p.waitForSelector("dialog[open] textarea", { timeout: 10000 });
  await wait(600);
};

try {
  const probe = await open("/about", 1280);
  const launcher = Boolean(await probe.$("[data-assistant-launcher]"));
  await probe.close();
  console.log(`assistant launcher in this build: ${launcher ? "yes" : "no"}`);

  let views = 0;
  for (const route of ROUTES) {
    for (const width of WIDTHS) {
      const p = await open(route, width);
      const o = await overflow(p);
      if (o.page > 0 || o.out.length) findings.push(`${route} ${width}: overflow ${o.page}px ${o.out.join(", ")}`);
      for (const f of await flush(p)) findings.push(`${route} ${width}: text at box edge ${f}`);
      const h1 = await p.$$eval("h1", (h) => h.length);
      if (h1 !== 1) findings.push(`${route} ${width}: ${h1} h1 elements`);
      if (process.env.SHOTS && SHOT_WIDTHS.includes(width)) await p.screenshot({ path: `${process.env.SHOTS}/${route.replaceAll("/", "_") || "home"}-${width}.png` as `${string}.png` });
      if (width === 375 || width === 1280) await audit(p, `${route} ${width}`);
      views++;
      await p.close();
    }
    console.log(`swept ${route}`);
  }

  // Every accordion row, opened in turn: the rows are tinted only while open.
  for (const width of WIDTHS) {
    const p = await open("/", width);
    for (const row of await p.$$("h3 > button[aria-expanded]")) {
      if ((await row.evaluate((b) => b.getAttribute("aria-expanded"))) !== "true") await row.evaluate((b) => (b as HTMLButtonElement).click());
      await wait(350);
      const o = await overflow(p);
      if (o.page > 0 || o.out.length) findings.push(`accordion ${width}: overflow ${o.out.join(", ")}`);
      for (const f of await flush(p)) findings.push(`accordion ${width}: text at box edge ${f}`);
      const clipped = await row.evaluate((b) => b.scrollWidth - b.clientWidth);
      if (clipped > 0) findings.push(`accordion ${width}: row title wider than its row by ${clipped}px`);
    }
    await p.close();
  }
  console.log("swept the accordion");

  if (launcher) {
    for (const width of WIDTHS) {
      const p = await open("/", width);
      // The launcher must not sit on top of the main action or the menu button.
      const covered = await p.evaluate(() => {
        const mine = document.querySelector("[data-assistant-launcher]")!.getBoundingClientRect();
        return [...document.querySelectorAll("header a, header button, main a")]
          .filter((e) => !e.matches("[data-assistant-launcher]"))
          .filter((e) => {
            const r = e.getBoundingClientRect();
            return r.width > 0 && r.top < innerHeight && r.left < mine.right && r.right > mine.left && r.top < mine.bottom && r.bottom > mine.top;
          })
          .map((e) => e.textContent?.trim() || e.getAttribute("aria-label"));
      });
      if (covered.length) findings.push(`/ ${width}: launcher overlaps ${covered.join(", ")}`);
      await openPanel(p);
      const box = await p.$eval("dialog[open]", (d) => {
        const r = d.getBoundingClientRect();
        const send = d.querySelector("textarea")!.getBoundingClientRect();
        return { fits: r.left >= -1 && r.right <= innerWidth + 1 && send.bottom <= innerHeight + 1, wide: d.scrollWidth - d.clientWidth };
      });
      if (!box.fits || box.wide > 0) findings.push(`panel ${width}: does not fit (${JSON.stringify(box)})`);
      if (width === 375 || width === 1280) {
        await audit(p, `panel welcome ${width}`);
        await p.type("dialog[open] textarea", "Show me projects");
        await p.keyboard.press("Enter");
        await wait(1500);
        await audit(p, `panel conversation ${width}`);
      }
      await p.close();
    }
    console.log("swept the assistant panel");
  }

  console.log(`\n${views} page views, ${findings.length} findings`);
  for (const f of findings) console.log(`- ${f}`);

  // Loading readings on a throttled phone profile, median of three. SKIP_LOAD=1 leaves them out.
  for (const route of process.env.SKIP_LOAD ? [] : ["/", "/work", "/contact"]) {
    const runs: { lcp: number; cls: number; blocked: number; kb: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const context = await browser.createBrowserContext();
      const p = await context.newPage();
      await p.setViewport({ width: 375, height: 740, isMobile: true, hasTouch: true });
      await p.emulateCPUThrottling(4);
      await p.emulateNetworkConditions({ download: (1.6e6 / 8), upload: 750e3 / 8, latency: 150 });
      await p.evaluateOnNewDocument(() => {
        const m = ((window as unknown as { __m: { lcp: number; cls: number; blocked: number } }).__m = { lcp: 0, cls: 0, blocked: 0 });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { const s = e as unknown as { value: number; hadRecentInput: boolean }; if (!s.hadRecentInput) m.cls += s.value; })).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.blocked += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
      });
      await p.goto(BASE + route, { waitUntil: "networkidle0", timeout: 60000 });
      await wait(1500);
      runs.push(await p.evaluate(() => {
        const m = (window as unknown as { __m: { lcp: number; cls: number; blocked: number } }).__m;
        const kb = performance.getEntriesByType("resource").filter((e) => e.name.endsWith(".js")).reduce((n, e) => n + (e as PerformanceResourceTiming).encodedBodySize, 0) / 1024;
        return { ...m, kb };
      }));
      await context.close();
    }
    const median = (key: "lcp" | "cls" | "blocked" | "kb") => runs.map((r) => r[key]).sort((a, b) => a - b)[1];
    console.log(`load ${route}: LCP ${Math.round(median("lcp"))} ms, CLS ${median("cls").toFixed(3)}, long-task time ${Math.round(median("blocked"))} ms, script ${Math.round(median("kb"))} KB compressed`);
  }
} finally {
  await browser.close();
  server.kill();
  fake.close();
}
