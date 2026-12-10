// A local stand-in for the OpenAI Responses API, driven by words in the visitor's latest message.
// It lets the real route, provider and interface run end to end without a key or any cost.
import { createServer, type ServerResponse } from "node:http";

const usage = { input_tokens: 10, output_tokens: 5 };

const TOOL_CALLS: [RegExp, string, unknown][] = [
  [/projects/i, "findProjects", { query: "AI automation" }],
  [/architect/i, "proposeArchitecture", {
    title: "Order platform for several sellers", requirements: ["Separate data per seller"], assumptions: ["One region at launch"],
    components: [{ name: "Web app", responsibility: "Seller and operator screens" }, { name: "API", responsibility: "Validates and scopes every request" }],
    technologyChoices: [{ choice: "PostgreSQL", reason: "Transactions and row-level security" }],
    tradeoffs: ["Shared schema is cheaper but needs strict tests"], risks: ["A missing tenant filter"], scalability: ["Move exports to workers"], security: ["Tenant comes from the session"], openQuestions: ["Expected order volume?"],
  }],
  [/scope/i, "createDiscoveryBrief", {
    projectOverview: "Booking tool for a small group of clinics", businessProblem: "Missed appointments", businessObjectives: ["Fewer no-shows"],
    targetUsers: "Reception staff and patients", functionalRequirements: ["Online booking", "Reminders"], technicalDirection: "Web app with scheduled jobs",
    highLevelArchitecture: ["Web app", "API", "Scheduler"], engineeringChallenges: ["Time zones"], risks: ["Reminder delivery"],
    questionsToClarify: ["How many clinics?"], suggestedNextSteps: ["Send an inquiry"],
  }],
  [/get in touch/i, "prepareInquiry", { projectType: "Web platform", message: "We run a small group of clinics and need online booking with reminders.", timeline: "Flexible" }],
];

const MARKDOWN = "Here is a **short answer** from the stand-in model.\n\n- First point\n- Second point with `code`\n\n<img src=x onerror=alert(1)> [not a link](https://elsewhere.example) See [/contact](/contact).";

type Input = { role?: string; type?: string; content?: { text?: string }[] };
export type UpstreamCall = { url?: string; auth?: string; body: Record<string, unknown> };

export function createFakeOpenAI(key: string) {
  const state = { calls: [] as UpstreamCall[], status: 200, script: [] as { name: string; args: unknown }[], slowChunks: 40, cancelled: 0 };

  const open = (res: ServerResponse) => res.writeHead(200, { "Content-Type": "text/event-stream" });
  const send = (res: ServerResponse, event: unknown) => res.write(`data: ${JSON.stringify(event)}\n\n`);
  const created = (n: number) => ({ type: "response.created", response: { id: `resp_${n}`, created_at: 0, model: "test-model", service_tier: null } });
  const completed = { type: "response.completed", response: { incomplete_details: null, usage, service_tier: null } };

  const server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      const body = JSON.parse(raw) as { tool_choice?: unknown; input: Input[] };
      state.calls.push({ url: req.url, auth: req.headers.authorization, body });
      const n = state.calls.length;
      const lastUser = body.input.findLastIndex((i) => i.role === "user");
      const said = body.input[lastUser]?.content?.map((c) => c.text).join(" ") ?? "";
      const answered = body.input.slice(lastUser).some((i) => i.type === "function_call_output");

      if (state.status !== 200 || /please fail/i.test(said)) {
        res.writeHead(state.status !== 200 ? state.status : 401, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: { message: `Incorrect API key provided: ${key}`, type: "invalid_request_error", code: "invalid_api_key" } }));
      }

      const keyword = answered ? undefined : TOOL_CALLS.find(([pattern]) => pattern.test(said));
      const next = body.tool_choice === "none" ? undefined : (state.script.shift() ?? (keyword && { name: keyword[1], args: keyword[2] }));
      // Holds the whole response back, so the waiting state can be seen.
      if (/think slowly/i.test(said)) {
        return void setTimeout(() => {
          open(res);
          send(res, created(n));
          const slow = { type: "message", id: `msg_${n}`, role: "assistant" };
          send(res, { type: "response.output_item.added", output_index: 0, item: slow });
          send(res, { type: "response.output_text.delta", item_id: slow.id, delta: "Thought about it." });
          send(res, { type: "response.output_item.done", output_index: 0, item: slow });
          send(res, completed);
          res.end();
        }, 4500);
      }
      open(res);
      send(res, created(n));
      if (next) {
        const call = { type: "function_call", id: `fc_${n}`, call_id: `call_${n}`, name: next.name, arguments: JSON.stringify(next.args) };
        send(res, { type: "response.output_item.added", output_index: 0, item: { ...call, arguments: "" } });
        send(res, { type: "response.function_call_arguments.delta", item_id: call.id, output_index: 0, delta: call.arguments });
        send(res, { type: "response.output_item.done", output_index: 0, item: { ...call, status: "completed" } });
        send(res, completed);
        return res.end();
      }

      const item = { type: "message", id: `msg_${n}`, role: "assistant" };
      const say = (delta: string) => send(res, { type: "response.output_text.delta", item_id: item.id, delta });
      const finish = () => {
        send(res, { type: "response.output_item.done", output_index: 0, item });
        send(res, completed);
        res.end();
      };
      send(res, { type: "response.output_item.added", output_index: 0, item });
      if (/slowly/i.test(said)) {
        let i = 0;
        const timer = setInterval(() => {
          if (i++ < state.slowChunks) return say(`Part ${i} of a long reply. `);
          clearInterval(timer);
          finish();
        }, 150);
        return res.on("close", () => {
          clearInterval(timer);
          if (!res.writableEnded) state.cancelled++;
        });
      }
      if (answered) say("I have laid that out above. This is a stand-in reply.");
      else if (/markdown/i.test(said)) say(MARKDOWN);
      else {
        say("Reply from the ");
        say("stand-in model.");
      }
      finish();
    });
  });

  const listen = (port = 0) => new Promise<number>((done) => server.listen(port, "127.0.0.1", () => done((server.address() as { port: number }).port)));
  return { state, listen, close: () => { server.closeAllConnections(); server.close(); } };
}
