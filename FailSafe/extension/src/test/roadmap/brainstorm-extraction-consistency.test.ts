// #464: the check of a model's Mind Map answer exists twice (extension host and browser, which
// share no bundle). Both must give the same result or the same refusal.
import { strict as assert } from "assert";
import { checkedExtraction } from "../../roadmap/services/brainstorm-extraction";
import { isReservedNodeId, seedGraphFromGenome } from "../../roadmap/services/brainstorm-seed";
// @ts-expect-error JS module without .d.ts
import { checkedExtraction as browserCheck } from "../../../src/roadmap/ui/modules/brainstorm-extraction.js";

const n = (extra: object = {}) => ({ id: "n1", label: "a", type: "Risk", confidence: 10, ...extra });
const seeded = seedGraphFromGenome({ nodes: [{ id: "g1" }] }).nodes[0].id;

const ANSWERS: unknown[] = [
  null, 5, "text", [], {}, { nodes: [] }, { edges: [] }, { nodes: {}, edges: [] }, { nodes: [n()] },
  ...[[], null, "none", {}].map((edges) => ({ nodes: [n()], edges, verbalResponse: "done" })),
  ...[n(), n({ label: "b" }), n({ label: 7 }), n({ id: "a", label: "b" })].map((second) => ({ nodes: [n(), second], edges: [] })),
  ...[null, 1, "x", [], {}, n({ id: "" }), n({ id: " " }), n({ id: 7 }), n({ id: {} }), n({ id: seeded }), n({ id: "CB-1" }), n({ id: "id-1" }), n({ id: `id-${seeded}` }), n({ id: "id-of-a" }),
    n({ id: undefined, label: seeded }), n({ label: "" }), n({ label: null }), n({ label: 2026 }), n({ type: 3 }), n({ type: null }),
    n({ source: "codebase", x: 1 }), n({ confidence: "9" }), n({ confidence: "" }), n({ confidence: true }), n({ confidence: -1 }),
    n({ confidence: 100 }), n({ confidence: 100.5 }), n({ confidence: null }), n({ confidence: Infinity }),
  ].map((node) => ({ nodes: [node], edges: [] })),
  ...[null, 5, {}, { source: "n1", target: "n1" }, { source: "n1", target: "n9", label: "x" }, { source: seeded, target: "n1" },
    { source: `id-${seeded}`, target: "n1" }, { source: "n1", target: "n1", label: 4 }, { source: 1, target: "n1" }, { source: ["n1"], target: "n1" },
  ].map((edge) => ({ nodes: [n(), n({ id: seeded }), n({ id: 1 })], edges: [edge], verbalResponse: 12 })),
];

function outcome(check: (json: unknown) => unknown, answer: unknown): unknown {
  try { return check(answer); } catch (error) { return `refused: ${(error as Error).message}`; }
}

suite("Mind Map answer check: server and browser agree (#464)", () => {
  test("same result or refusal for every answer", () => {
    for (const answer of ANSWERS) {
      assert.deepEqual(outcome(browserCheck, answer), outcome(checkedExtraction, answer), JSON.stringify(answer));
    }
  });

  test("in neither can a given id meet a changed or a made one", () => {
    const given = [seeded, `id-${seeded}`, `id-id-${seeded}`, "id-of-b", "id-id-of-b", "idea-b", "n1"];
    const nodes = [...given.map((id) => n({ id, label: `label of ${id}` })), n({ id: undefined, label: "b" }), n({ label: "c" })];
    for (const check of [browserCheck, checkedExtraction]) {
      const result = check({ nodes, edges: given.map((id) => ({ source: id, target: id })) });
      const labels = new Map(result.nodes.map((node: { id: string; label: string }) => [node.id, node.label]));
      assert.deepEqual([...labels.values()], nodes.map((node) => node.label));
      assert.deepEqual(result.edges.map((edge: { source: string }) => labels.get(edge.source)), given.map((id) => `label of ${id}`));
    }
  });

  test("neither gives a node an id that the repository seed really uses", () => {
    for (const check of [browserCheck, checkedExtraction]) {
      for (const node of [n({ id: seeded }), n({ id: undefined, label: seeded }), n({ id: seeded, label: "" })]) {
        const [{ id }] = check({ nodes: [node], edges: [] }).nodes;
        assert.ok(id && id !== seeded && !isReservedNodeId(id), id);
      }
    }
  });
});
