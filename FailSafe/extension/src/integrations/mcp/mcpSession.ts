/**
 * mcpSession: session record and generation ownership for McpClientHost
 * (plan-v610-682-mcp-admission LD1, LD2, LD8).
 *
 * Each connect attempt gets a private session. The owner holds at most one
 * current session and a monotonic generation that moves on every new attempt
 * and every invalidation (disconnect, idle disconnect, external close) and is
 * never reused. Invalidation is synchronous: the session is detached, marked
 * not admitted and its idle scheduler disposed before anything awaits, so an
 * old close, finally or idle callback can never touch a replacement. The host
 * closes each owned session at most once; an external transport close needs
 * no host close because the transport is already gone.
 */
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';

import type { McpToolDeclaration } from './mcpDiscovery';
import type { ProtocolCaptureTransport } from './protocolCaptureTransport';

/** The idle-scheduler surface a session needs (`IdleScheduler` satisfies it). */
export interface McpSessionIdle {
  beginCall(): void;
  endCall(): void;
  cancel(): void;
  dispose(): void;
}

export interface McpSession {
  readonly generation: number;
  readonly client: Client;
  readonly transport: ProtocolCaptureTransport;
  readonly idle: McpSessionIdle;
  admitted: boolean;
  closed: boolean;
  capabilities: Set<string>;
  declarations: readonly McpToolDeclaration[];
  protocolVersion?: string;
}

export class McpSessionOwner {
  private current: McpSession | null = null;
  private generation = 0;

  /** Starts a new pending (not admitted) attempt and makes it current. */
  begin(client: Client, transport: ProtocolCaptureTransport, makeIdle: (s: () => McpSession) => McpSessionIdle): McpSession {
    if (this.current) this.invalidate(this.current);
    let session!: McpSession;
    const idle = makeIdle(() => session);
    session = {
      generation: ++this.generation, client, transport, idle,
      admitted: false, closed: false, capabilities: new Set(), declarations: [],
    };
    this.current = session;
    return session;
  }

  /** True only for the current session at the current generation. */
  isCurrent(session: McpSession): boolean {
    return this.current === session && session.generation === this.generation;
  }

  /** The current admitted session, or null. */
  admitted(): McpSession | null {
    return this.current?.admitted ? this.current : null;
  }

  /** The current session (pending or admitted), or null. */
  peek(): McpSession | null {
    return this.current;
  }

  /** Synchronously detaches the session if it is still current. */
  invalidate(session: McpSession): void {
    if (this.current !== session) return;
    this.current = null;
    this.generation++;
    session.admitted = false;
    session.idle.dispose();
  }

  /** Invalidates, then closes the client once. Close failures carry no authority. */
  async close(session: McpSession): Promise<void> {
    this.invalidate(session);
    if (session.closed) return;
    session.closed = true;
    try { await session.client.close(); } catch { /* the session is already revoked */ }
  }

  /** External transport close: invalidate only; the transport is gone. */
  externalClose(session: McpSession): void {
    this.invalidate(session);
    session.closed = true;
  }
}
