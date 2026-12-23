// #464: a language model's answer changes the Mind Map only when all of it can be shown, small
// slips do not cost the user the answer, and no answer looks like repository evidence.
import { strict as assert } from "assert";
import { BrainstormService, type BrainstormNode } from "../../roadmap/services/BrainstormService";
import { setupBrainstormGraphRoutes } from "../../roadmap/routes/brainstorm-graph-routes";
import type { ApiRouteDeps } from "../../roadmap/routes/types";
// @ts-expect-error JS module without .d.ts
import { BrainstormGraph } from "../../../src/roadmap/ui/modules/brainstorm-graph.js";
// @ts-expect-error JS module without .d.ts
import { WebLlmEngine } from "../../../src/roadmap/ui/modules/web-llm-engine.js";

const node = (id: unknown, extra: object = {}) => ({ id, label: `idea ${String(id)}`, type: "Feature", confidence: 80, ...extra });
const edge = (source: unknown, target: unknown) => ({ source, target, label: "needs" });
const TWO = [node("n1"), node("n2")];
const GOOD = { nodes: TWO, edges: [edge("n1", "n2")], verbalResponse: "ok" };

/** Answers with an entry that shows nothing. */
const REFUSED: Array<[string, unknown]> = [
  ["an empty node", { nodes: [node("n1"), null], edges: [] }],
  ["plain text in place of a node", { nodes: [node("n1"), "login"], edges: [] }],
  ["a node with neither a label nor an id", { nodes: [node("n1"), { type: "Risk" }], edges: [] }],
  ["nodes that are no list", { nodes: { n1: node("n1") }, edges: [] }],
];

/** Answers with a slip: what the map holds afterwards, nodes and edges. */
const REPAIRED: Array<[string, unknown, unknown[], unknown[]]> = [
  ["no edges", { nodes: TWO }, TWO, []],
  ["edges null", { nodes: TWO, edges: null }, TWO, []],
  ["numbers as ids", { nodes: [node(1), node(2)], edges: [edge(1, 2)] }, [node("1"), node("2")], [edge("1", "2")]],
  ["an edge without a target", { ...GOOD, edges: [edge("n1", undefined), edge("n1", "n2")] }, TWO, [edge("n1", "n2")]],
  ["an empty edge", { ...GOOD, edges: [null, edge("n1", "n2")] }, TWO, [edge("n1", "n2")]],
  ["an edge to an absent node", { ...GOOD, edges: [edge("n1", "ghost"), edge("n1", "n2")] }, TWO, [edge("n1", "n2")]],
  ["a node without a type", { nodes: [node("n1", { type: undefined })], edges: [] }, [node("n1")], []],
  ["a node without a label", { nodes: [node("n1"), node("Login", { label: "" })], edges: [] }, [node("n1"), node("Login", { label: "Login" })], []],
  ["nodes without an id", { nodes: [{ label: "login" }, { label: "db", type: "Database" }], edges: [] },
    [{ id: "id-of-login", label: "login", type: "Feature", confidence: -1 }, { id: "id-of-db", label: "db", type: "Database", confidence: -1 }], []],
  ["one id for two ideas", { ...GOOD, nodes: [...TWO, node("n1", { label: "other" })] }, [...TWO, node("id-of-other", { label: "other" })], [edge("n1", "n2")]],
  ["one node twice, of which the first counts", { ...GOOD, nodes: [...TWO, node("n1", { type: "Risk" })] }, TWO, [edge("n1", "n2")]],
  ["reserved repository ids", { nodes: [node("cb-1", { label: "a" }), node("n2")], edges: [edge("n2", "cb-1")] },
    [node("id-cb-1", { label: "a" }), node("n2")], [edge("n2", "id-cb-1")]],
  ["an id that looks like a made one", { nodes: [node("id-of-auth", { label: "OAuth" }), { label: "auth" }, node("n2")], edges: [edge("n2", "id-of-auth")] },
    [node("id-id-of-auth", { label: "OAuth" }), { id: "id-of-auth", label: "auth", type: "Feature", confidence: -1 }, node("n2")], [edge("n2", "id-id-of-auth")]],
  ["an edge to an id that the answer gave to no node", { nodes: [node("n2", { label: "c" }), node("n2", { label: "a" })], edges: [edge("id-of-a", "n2")] },
    [node("n2", { label: "c" }), node("id-of-a", { label: "a" })], []],
  ["a reserved id and the id it is changed to", { nodes: [node("id-cb-1", { label: "a" }), node("cb-1", { label: "b" }), node("n2")], edges: [edge("n2", "cb-1")] },
    [node("id-id-cb-1", { label: "a" }), node("id-cb-1", { label: "b" }), node("n2")], [edge("n2", "id-cb-1")]],
  ["a model that names a source", { nodes: [node("n1", { source: "codebase", fx: 1 })], edges: [] }, [node("n1")], []],
];

async function answered(...answers: unknown[]) {
  let calls = 0;
  const service = new BrainstormService(async () => JSON.stringify(answers[Math.min(calls++, answers.length - 1)]));
  const result = await service.processTranscript("an idea");
  return { result, calls, graph: service.getGraph() };
}

suite("Mind Map: model answers are checked before they change the graph (#464)", () => {
  for (const [name, answer] of REFUSED) {
    test(`${name}: the graph stays as it was and the transcript is queued`, async () => {
      const { result, calls, graph } = await answered(answer);
      assert.deepEqual(graph, { nodes: [], edges: [] });
      assert.equal(result.queued?.transcript, "an idea");
      assert.equal(calls, 2, "asked once more with the strict prompt");
    });
  }

  for (const [name, answer, nodes, edges] of REPAIRED) {
    test(`${name}: the ideas reach the graph and the browser`, async () => {
      const { result, calls, graph } = await answered(answer);
      assert.deepEqual(graph, { nodes, edges });
      assert.deepEqual([result.extraction?.nodes, result.extraction?.edges], [nodes, edges]);
      assert.equal(calls, 1);
    });
  }

  test("a good second answer is used", async () => {
    const { graph } = await answered({ nodes: [node("n9"), null], edges: [] }, GOOD);
    assert.deepEqual(graph, { nodes: TWO, edges: GOOD.edges });
  });

  test("a rating is a number from 0 to 100, also written as text; anything else is not rated", async () => {
    const ratings = [0, 100, "85", undefined, "", "high", null, -5, 101];
    const { graph } = await answered({ nodes: ratings.map((confidence, i) => node(`n${i}`, { confidence })), edges: [] });
    assert.deepEqual(graph.nodes.map((n) => n.confidence), [0, 100, 85, -1, -1, -1, -1, -1, -1]);
  });
});

suite("Mind Map: the browser model's answers get the same check (#464)", () => {
  const prompts: string[] = [];

  async function browserAnswer(answer: unknown, native = false) {
    const engine = new WebLlmEngine({});
    const text = JSON.stringify(answer);
    prompts.length = 0;
    engine.isReady = true;
    engine.isNativeAiAvailable = native;
    engine._nativeLmFactory = {
      create: async (options: { systemPrompt: string }) => { prompts.push(options.systemPrompt); return { prompt: async () => text }; },
    };
    engine.pipeline = async (prompt: string) => { prompts.push(prompt); return [{ generated_text: text }]; };
    return engine.extractGraph("we should add a login page");
  }

  for (const [name, answer] of REFUSED) {
    test(`${name}: keyword extraction is used instead`, async () => {
      assert.equal((await browserAnswer(answer)).status, "heuristic-extracted");
    });
  }

  test("no slip costs the user the model's answer (it did not before this check either)", async () => {
    for (const [name, answer] of REPAIRED) assert.equal((await browserAnswer(answer)).status, "browser-extracted", name);
  });

  for (const [name, answer, nodes, edges] of REPAIRED) {
    test(`${name}: the model's ideas are used, not keyword extraction`, async () => {
      const result = await browserAnswer(answer);
      assert.equal(result.status, "browser-extracted");
      assert.deepEqual([result.nodes, result.edges], [nodes, edges]);
    });
  }

  test("both browser prompts name every field that is read", async () => {
    for (const [native, status] of [[true, "native-ai-extracted"], [false, "browser-extracted"]] as const) {
      assert.equal((await browserAnswer(GOOD, native)).status, status);
      for (const field of ["id", "label", "type", "confidence", "source", "target"]) assert.ok(prompts[0].includes(`"${field}":`), `${status}: ${field}`);
    }
  });

  test("a model that follows the example of a prompt adds the ideas of a second dictation too", async () => {
    for (const native of [true, false]) {
      await browserAnswer(GOOD, native);
      const example = JSON.parse(prompts[0].match(/\{"nodes".*\]\}/)?.[0] ?? "{}");
      const numbered = example.nodes.some((n: BrainstormNode) => /\d/.test(n.id));
      const graph = new BrainstormGraph();
      for (const labels of [["login page", "login token"], ["billing", "invoices"]]) {
        const [a, b] = labels.map((label, i) => (numbered ? `n${i + 1}` : label.replace(" ", "-")));
        graph.applyExtraction(await browserAnswer({ nodes: [node(a, { label: labels[0] }), node(b, { label: labels[1] })], edges: [edge(a, b)] }, native));
      }
      assert.deepEqual(graph.nodes.map((n: BrainstormNode) => n.label), ["login page", "login token", "billing", "invoices"]);
      assert.deepEqual(graph.edges, [edge("login-page", "login-token"), edge("billing", "invoices")]);
    }
  });
});

suite("Mind Map: POST /node and reserved repository ids (#464)", () => {
  function post(id: string, label = "idea") {
    let handler: ((req: unknown, res: unknown) => void) | undefined;
    const app = { post: (_path: string, h: typeof handler) => { handler = h; }, get() {}, patch() {}, delete() {} };
    const service = new BrainstormService(async () => "");
    const sent: { status: number; events: unknown[]; body?: BrainstormNode & { error?: string } } = { status: 200, events: [] };
    const deps = { rejectIfRemote: () => false, brainstormService: service, broadcast: (e: unknown) => sent.events.push(e) };
    setupBrainstormGraphRoutes(app as never, deps as unknown as ApiRouteDeps);
    const res = { status(code: number) { sent.status = code; return res; }, json(body: never) { sent.body = body; } };
    handler!({ body: { label, id } }, res);
    return { ...sent, nodes: service.getGraph().nodes };
  }

  test("a reserved id is refused and nothing is stored or announced", () => {
    const answer = post("cb-g1");
    assert.equal(answer.status, 400);
    assert.match(String(answer.body?.error), /reserved/);
    assert.deepEqual([answer.nodes, answer.events], [[], []]);
  });

  test("other ids, also from the browser's keyword extraction, still work", () => {
    for (const id of ["h-1-0", "n1", "abcb-1", "id-cb-1"]) assert.equal(post(id).nodes[0].id, id);
  });

  test("the id made from the longest label comes back whole, so the browser knows the node", async () => {
    const label = "x".repeat(200);
    const [{ id }] = (await answered({ nodes: [{ label }], edges: [] })).graph.nodes;
    assert.equal(post(id, label).nodes[0].id, id);
  });
});
