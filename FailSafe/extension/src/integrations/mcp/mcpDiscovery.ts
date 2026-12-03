/**
 * mcpDiscovery: `tools/list` handling for McpClientHost
 * (plan-v610-682-mcp-admission LD4; #463 program plan LD25 (b)).
 *
 * Legacy mode (every existing consumer) keeps today's contract: a failed,
 * timed-out or non-array listing leaves the session connected with an empty
 * capability set. Strict mode (`requireCapabilities: true`) fails the attempt
 * on any of: a throwing or timed-out listing, missing or non-array `tools`, a
 * non-empty or malformed `nextCursor` (pagination is refused in this slice),
 * a duplicate name, a tool without a non-empty string name or with a
 * non-object `inputSchema`, more than 128 tools, or a serialized list over
 * 256 KiB. Discovery never grants permission: the consumer's preCallGate
 * still decides what may be called.
 */
import { withDeadline } from './mcpDeadline';

export const STRICT_MAX_TOOLS = 128;
export const STRICT_MAX_BYTES = 256 * 1024;

export interface McpToolDeclaration {
  readonly name: string;
  readonly description?: string;
  readonly inputSchema: Readonly<Record<string, unknown>>;
}

export interface McpDiscovery {
  capabilities: Set<string>;
  declarations: readonly McpToolDeclaration[];
}

interface ListingClient {
  listTools(params?: unknown, options?: { timeout?: number }): Promise<unknown>;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function legacyNames(result: unknown): Set<string> {
  const list = isRecord(result) ? result.tools : undefined;
  if (!Array.isArray(list)) return new Set();
  const names = list
    .map((t) => (isRecord(t) ? t.name : null))
    .filter((n): n is string => typeof n === 'string' && n.length > 0);
  return new Set(names);
}

function strictDeclaration(tool: unknown, seen: Set<string>, refuse: (why: string) => never): McpToolDeclaration {
  if (!isRecord(tool)) refuse('tool is not an object');
  const { name, description, inputSchema } = tool;
  if (typeof name !== 'string' || name.length === 0) refuse('tool name is missing');
  if (seen.has(name)) refuse(`duplicate tool ${name}`);
  if (!isRecord(inputSchema)) refuse(`tool ${name} has no object inputSchema`);
  seen.add(name);
  const declaration = { name, inputSchema: structuredClone(inputSchema) };
  return typeof description === 'string' ? { ...declaration, description } : declaration;
}

/** Validates one complete `tools/list` page; throws on any strict violation. */
export function strictDeclarations(result: unknown, errorPrefix: string): McpToolDeclaration[] {
  const refuse = (why: string): never => { throw new Error(`${errorPrefix}: strict discovery refused: ${why}`); };
  if (!isRecord(result) || !Array.isArray(result.tools)) refuse('tools list is missing or not an array');
  const { tools, nextCursor } = result as { tools: unknown[]; nextCursor?: unknown };
  if (nextCursor !== undefined && (typeof nextCursor !== 'string' || nextCursor.length > 0)) refuse('pagination is not supported');
  if (tools.length > STRICT_MAX_TOOLS) refuse(`more than ${STRICT_MAX_TOOLS} tools`);
  if (Buffer.byteLength(JSON.stringify(tools), 'utf8') > STRICT_MAX_BYTES) refuse('tools list exceeds 256 KiB');
  const seen = new Set<string>();
  return tools.map((tool) => strictDeclaration(tool, seen, refuse));
}

/** Runs `tools/list` under the phase deadline in the requested mode. */
export async function discover(
  client: ListingClient,
  strict: boolean,
  timeoutMs: number,
  errorPrefix: string,
): Promise<McpDiscovery> {
  let result: unknown;
  try {
    result = await withDeadline(client.listTools(undefined, { timeout: timeoutMs }), timeoutMs, `${errorPrefix} tools/list`);
  } catch (err) {
    if (strict) throw err;
    return { capabilities: new Set(), declarations: [] };
  }
  if (!strict) return { capabilities: legacyNames(result), declarations: [] };
  const declarations = strictDeclarations(result, errorPrefix);
  return { capabilities: new Set(declarations.map((d) => d.name)), declarations };
}
