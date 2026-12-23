// FailSafe Command Center - check a browser model's Mind Map answer (#464).
// Twin of brainstorm-extraction.ts on the server, where the reasons are written down;
// brainstorm-extraction-consistency.test.ts holds both to the same results.

const SEED_PREFIX = 'cb-';
const OWN_PREFIX = 'id-';

/**
 * What both browser prompts ask for. The ids are words, because the map takes a known id for a
 * known idea: with ids counted from n1 in every answer, a second dictation would add nothing.
 */
export const ANSWER_FORMAT = 'Format: {"nodes": [{ "id": "login-page", "label": "...", "type": "Feature", "confidence": 80 }, '
  + '{ "id": "user-database", "label": "...", "type": "Database", "confidence": 60 }], '
  + '"edges": [{ "source": "login-page", "target": "user-database", "label": "needs" }]}. '
  + 'Each id is made of the words that name its idea. confidence is a number from 0 to 100.';

function textOf(value) {
  const text = typeof value === 'number' && Number.isFinite(value) ? String(value) : value;
  return typeof text === 'string' && text.trim() ? text : '';
}

function idFromLabel(label) {
  return `${OWN_PREFIX}of-${label}`;
}

function idOf(value) {
  const id = textOf(value);
  return id.startsWith(SEED_PREFIX) || id.startsWith(OWN_PREFIX) ? OWN_PREFIX + id : id;
}

function ratingOf(value) {
  const rating = typeof value === 'string' && value.trim() ? Number(value) : value;
  return typeof rating === 'number' && rating >= 0 && rating <= 100 ? rating : -1;
}

function nodeOf(value) {
  if (typeof value !== 'object' || value === null) throw new Error('LLM node is not an object');
  const { id, label, type, confidence } = value;
  const name = textOf(label) || textOf(id);
  if (!name) throw new Error('LLM node has neither a label nor an id');
  return {
    id: idOf(id) || idFromLabel(name), label: name, type: textOf(type) || 'Feature',
    confidence: ratingOf(confidence),
  };
}

function nodesById(values) {
  const nodes = new Map();
  for (const node of values.map(nodeOf)) {
    const known = nodes.get(node.id);
    if (known && known.label !== node.label) node.id = idFromLabel(node.label);
    if (!nodes.has(node.id)) nodes.set(node.id, node);
  }
  return nodes;
}

function edgeOf(value) {
  const { source, target, label } = value ?? {};
  return { source: idOf(source), target: idOf(target), label: textOf(label) };
}

export function checkedExtraction(json) {
  const answer = json ?? {};
  if (!Array.isArray(answer.nodes)) throw new Error('LLM response has no list of nodes');
  const nodes = nodesById(answer.nodes);
  const edges = (Array.isArray(answer.edges) ? answer.edges : []).map(edgeOf)
    .filter((edge) => nodes.has(edge.source) && nodes.has(edge.target));
  return { nodes: [...nodes.values()], edges, verbalResponse: textOf(answer.verbalResponse) };
}
