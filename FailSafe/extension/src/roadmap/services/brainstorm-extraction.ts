/**
 * Turn a language model's Mind Map answer into nodes and edges the graph can take (#464).
 * Slips that leave an idea readable are repaired; an answer with an entry that shows nothing is
 * refused before any of it reaches the graph. No node can pass as repository evidence.
 * Twin of brainstorm-extraction.js in the browser, which has no shared bundle with this code;
 * brainstorm-extraction-consistency.test.ts holds both to the same results.
 */
import type { BrainstormEdge, BrainstormNode, ExtractionResult } from "./BrainstormService";
import { isReservedNodeId } from "./brainstorm-seed";

type Fields = Record<string, unknown>;

/** Text, or a number as text, because models also write ids as 1 and 2. Anything else is "". */
function textOf(value: unknown): string {
  const text = typeof value === "number" && Number.isFinite(value) ? String(value) : value;
  return typeof text === "string" && text.trim() ? text : "";
}

/** Starts every id that is made or changed here. */
const OWN_PREFIX = "id-";

/** The id of an idea that came without one of its own. */
function idFromLabel(label: string): string {
  return `${OWN_PREFIX}of-${label}`;
}

/**
 * A reserved id is changed, for nodes and edge ends alike, so an edge still finds its node. So is
 * a given id with our own prefix: no given id can then meet a made one, in this or a later answer.
 */
function idOf(value: unknown): string {
  const id = textOf(value);
  return isReservedNodeId(id) || id.startsWith(OWN_PREFIX) ? OWN_PREFIX + id : id;
}

/** -1 is the map's existing "not rated". */
function ratingOf(value: unknown): number {
  const rating = typeof value === "string" && value.trim() ? Number(value) : value;
  return typeof rating === "number" && rating >= 0 && rating <= 100 ? rating : -1;
}

/** Copy known fields only: `source` says where a node comes from, so a model never sets it. */
function nodeOf(value: unknown): BrainstormNode {
  if (typeof value !== "object" || value === null) throw new Error("LLM node is not an object");
  const { id, label, type, confidence } = value as Fields;
  const name = textOf(label) || textOf(id);
  if (!name) throw new Error("LLM node has neither a label nor an id");
  return {
    id: idOf(id) || idFromLabel(name), label: name, type: textOf(type) || "Feature",
    confidence: ratingOf(confidence),
  };
}

/**
 * A repeated node is kept once. Another idea under a used id gets one of its own, so it is not
 * lost; the first idea keeps the id and with it the edges, as in the graph itself.
 */
function nodesById(values: unknown[]): Map<string, BrainstormNode> {
  const nodes = new Map<string, BrainstormNode>();
  for (const node of values.map(nodeOf)) {
    const known = nodes.get(node.id);
    if (known && known.label !== node.label) node.id = idFromLabel(node.label);
    if (!nodes.has(node.id)) nodes.set(node.id, node);
  }
  return nodes;
}

function edgeOf(value: unknown): BrainstormEdge {
  const { source, target, label } = (value ?? {}) as Fields;
  return { source: idOf(source), target: idOf(target), label: textOf(label) };
}

/** The whole answer, or an error: callers change the graph only after this returned. */
export function checkedExtraction(json: unknown): ExtractionResult {
  const answer = (json ?? {}) as Fields;
  if (!Array.isArray(answer.nodes)) throw new Error("LLM response has no list of nodes");
  const nodes = nodesById(answer.nodes);
  // Without edges the ideas are still worth showing. Like the repository seed, an edge without
  // both of its nodes is left out: the graph library stops drawing at such an edge.
  const edges = (Array.isArray(answer.edges) ? answer.edges : []).map(edgeOf)
    .filter((edge) => nodes.has(edge.source) && nodes.has(edge.target));
  return { nodes: [...nodes.values()], edges, verbalResponse: textOf(answer.verbalResponse) };
}
