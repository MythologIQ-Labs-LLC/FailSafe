// MCP client substrate barrel — shared by Bicameral + Open Design integrations.
// Promoted at the second integration (B-INT-4); see plan-qor-b-int-4-mcp-client-host.md.

export { McpClientHost } from './McpClientHost';
export type { McpClientHostOptions, McpAdmission, McpCallOptions } from './McpClientHost';
export type { McpToolDeclaration } from './mcpDiscovery';
export { IdleScheduler, DEFAULT_IDLE_DISCONNECT_MS } from './idle-scheduler';
export type { IdleSchedulerOptions } from './idle-scheduler';
