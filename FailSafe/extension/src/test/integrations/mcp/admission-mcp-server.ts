// #682 admission fixture server (plan-v610-682-mcp-admission QST-35, V4):
// a real MCP stdio server on the locked SDK, spawned by
// McpClientHost.sdkStdio.test.ts. Behaviour comes from FIXTURE_BEHAVIOR:
//   normal | hold-initialize | hold-list | hold-tool | cursor | duplicate | close-mid-call |
//   output-schema (a schema its own result breaks) | bad-output-schema (one that does not compile)
// Every hold blocks until the file named by FIXTURE_RELEASE_PATH exists
// (fs.watch on its folder plus a one-shot existence check); no timer ever
// decides an outcome.
//
// SELF-CONTAINED: only @modelcontextprotocol/sdk and Node stdlib, so it
// compiles to a standalone .js the test can spawn.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, type JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';
import * as fs from 'fs';
import * as path from 'path';

const BEHAVIOR = process.env.FIXTURE_BEHAVIOR ?? 'normal';
const RELEASE = process.env.FIXTURE_RELEASE_PATH ?? '';

let releasePromise: Promise<void> | null = null;

/** Resolves once the release file exists. */
function released(): Promise<void> {
  if (releasePromise) return releasePromise;
  releasePromise = new Promise<void>((resolve) => {
    if (!RELEASE) return resolve();
    const check = (): boolean => {
      if (!fs.existsSync(RELEASE)) return false;
      watcher.close();
      resolve();
      return true;
    };
    const watcher = fs.watch(path.dirname(RELEASE), () => { check(); });
    check();
  });
  return releasePromise;
}

const TOOL = { name: 'fixture.echo', description: 'echoes its input', inputSchema: { type: 'object' as const, additionalProperties: true } };

/** What a server could use to run its own pattern, or a compile error, in the editor. */
const OUTPUT_SCHEMAS: Record<string, { type: 'object'; properties: Record<string, object> }> = {
  'output-schema': { type: 'object', properties: { v: { type: 'string', pattern: '^never$' } } },
  'bad-output-schema': { type: 'object', properties: { v: { type: 'string', pattern: '(' } } },
};
const OUTPUT_SCHEMA = OUTPUT_SCHEMAS[BEHAVIOR];

const server = new Server({ name: 'admission-fixture', version: '1.0.0' }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => {
  if (BEHAVIOR === 'hold-list') await released();
  if (BEHAVIOR === 'cursor') return { tools: [TOOL], nextCursor: 'page-2' };
  if (BEHAVIOR === 'duplicate') return { tools: [TOOL, TOOL] };
  return { tools: [OUTPUT_SCHEMA ? { ...TOOL, outputSchema: OUTPUT_SCHEMA } : TOOL] };
});

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  if (BEHAVIOR === 'close-mid-call') process.exit(0);
  if (BEHAVIOR === 'hold-tool') await released();
  return { content: [{ type: 'text', text: JSON.stringify({ echoed: req.params.arguments ?? {} }) }], ...(OUTPUT_SCHEMA ? { structuredContent: { v: 'x' } } : {}) };
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  if (BEHAVIOR !== 'hold-initialize') return;
  // Hold the initialize request (handled inside the SDK Server) until release.
  const deliver = transport.onmessage;
  transport.onmessage = (message: JSONRPCMessage) => {
    const isInit = (message as { method?: string }).method === 'initialize';
    if (!isInit) { deliver?.(message); return; }
    void released().then(() => deliver?.(message));
  };
}

void main();
