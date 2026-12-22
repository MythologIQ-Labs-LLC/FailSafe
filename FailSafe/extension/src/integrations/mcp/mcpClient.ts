/**
 * The SDK client McpClientHost uses by default.
 *
 * By default the SDK compiles each `outputSchema` a server lists and runs it
 * against that tool's results, inside the extension host. A schema `pattern`
 * is a regular expression the server chose, and a slow one blocks the whole
 * editor: no deadline can fire while it runs. So server schemas are never
 * compiled or run here. The host's runtimeGuard and each consumer's own
 * parser check results instead.
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { JsonSchemaValidator, jsonSchemaValidator } from '@modelcontextprotocol/sdk/validation/types.js';

const ignoreServerSchemas: jsonSchemaValidator = {
  getValidator<T>(): JsonSchemaValidator<T> {
    return (input) => ({ valid: true, data: input as T, errorMessage: undefined });
  },
};

export function newMcpClient(name: string, version = '1.0.0'): Client {
  return new Client({ name, version }, { jsonSchemaValidator: ignoreServerSchemas });
}
