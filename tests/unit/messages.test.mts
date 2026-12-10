import { test } from "node:test";
import assert from "node:assert/strict";
import type { UIMessage } from "ai";
import { LIMITS } from "../../src/lib/ai/limits.ts";
import { parseConversation } from "../../src/lib/ai/validation.ts";
import { blocksOf, copyText, errorText, sourcesOf, toWire } from "../../src/lib/assistant/messages.ts";
import { pageLink, spoken } from "../../src/lib/assistant/pages.ts";

test("screen readers hear words, not markdown", () => {
  assert.equal(spoken("**Yes.** See the [/contact](/contact) page or `/work`."), "Yes. See the contact page or /work.");
});

test("model links: only this site's known pages, with readable labels", () => {
  assert.deepEqual(pageLink("[/contact](/contact)"), { href: "/contact", label: "contact" });
  assert.deepEqual(pageLink("[contact page](/contact)"), { href: "/contact", label: "contact page" });
  assert.equal(pageLink("[/work/high-volume-processing-system](/work/high-volume-processing-system)")?.label, "High-Volume Backend Processing System");
  for (const bad of ["[x](https://evil.example)", "[x](//evil.example)", "[x](javascript:alert(1))", "[x](/work/invented-project)", "[x](/contact?next=//evil.example)", "plain /contact"]) {
    assert.equal(pageLink(bad), null, bad);
  }
});

const msg = (role: "user" | "assistant", parts: unknown[], id = "m") => ({ id, role, parts }) as UIMessage;
const said = (role: "user" | "assistant", text: string) => msg(role, [{ type: "text", text }]);

test("wire: only text goes back, and the server accepts it", () => {
  const history = [
    said("user", "Hi"),
    msg("assistant", [{ type: "step-start" }, { type: "tool-findProjects", toolCallId: "1", state: "output-available", output: { matches: ["z".repeat(50_000)] } }, { type: "text", text: "Here" }, { type: "source-url", sourceId: "s", url: "/work" }]),
    msg("assistant", [{ type: "tool-findProjects", toolCallId: "2", state: "input-streaming" }]),
    said("user", "More"),
  ];
  const wire = toWire(history);
  assert.deepEqual(wire.map((m) => m.role), ["user", "assistant", "user"]);
  assert.doesNotMatch(JSON.stringify(wire), /tool-|source|zzz/);
  assert.ok(parseConversation(JSON.stringify({ messages: wire })).ok);
});

test("wire: long conversations stay inside the body limit, even in multi-byte text", () => {
  for (const char of ["a", "\u6f22"]) {
    const history = Array.from({ length: 60 }, (_, i) => said(i % 2 ? "assistant" : "user", char.repeat(i % 2 ? 6000 : 2000)));
    history.push(said("user", char.repeat(2000)));
    const body = JSON.stringify({ messages: toWire(history) });
    assert.ok(Buffer.byteLength(body) <= LIMITS.bodyBytes, `${Buffer.byteLength(body)}`);
    assert.ok(parseConversation(body).ok);
  }
});

test("errors: only our own wording reaches the visitor", () => {
  assert.equal(errorText(new Error(JSON.stringify({ message: "Please wait." }))), "Please wait.");
  assert.match(errorText(new Error(JSON.stringify({ message: "Not found." }))), /unavailable/);
  assert.match(errorText(new Error("<html>504 upstream secret</html>")), /Could not reach/);
});

test("blocks: activity follows real tool states and cards need real output", () => {
  const part = (state: string, output?: unknown) => ({ type: "tool-findProjects", toolCallId: "1", state, output });
  const kinds = (p: unknown) => blocksOf(msg("assistant", [p])).map((b) => (b.kind === "step" ? `${b.step.state}:${b.step.label}` : b.kind));
  assert.deepEqual(kinds(part("input-streaming")), ["running:Reviewing relevant projects"]);
  assert.deepEqual(kinds(part("output-available", { matches: [] })), ["done:Reviewed relevant projects", "card"]);
  assert.deepEqual(kinds(part("output-error")), ["failed:Reviewing relevant projects: not completed"]);
  assert.deepEqual(kinds(part("output-available", { error: "limit" })), ["failed:Reviewing relevant projects: not completed"]);
  assert.deepEqual(kinds({ type: "tool-runShell", toolCallId: "9", state: "output-available", output: {} }), []);
  assert.deepEqual(kinds({ type: "reasoning", text: "private" }), []);
});

test("sources and copy: off-site links are dropped, cards are copied as text", () => {
  const reply = msg("assistant", [
    { type: "tool-prepareInquiry", toolCallId: "1", state: "output-available", output: { draft: { projectType: "Web platform", message: "Booking tool" } } },
    { type: "text", text: "Done" },
    ...["/work", "//evil.example", "https://evil.example", "javascript:alert(1)"].map((url) => ({ type: "source-url", sourceId: url, url })),
  ]);
  assert.deepEqual(sourcesOf(reply).map((s) => s.url), ["/work"]);
  assert.match(copyText(reply), /not sent[\s\S]*Booking tool[\s\S]*Done/);
});
