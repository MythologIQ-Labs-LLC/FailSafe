/**
 * McpClientHost — generic substrate for MCP-over-stdio client wrappers.
 *
 * Shared lifecycle for Bicameral and Open Design (B-INT-4), corrected by #682
 * (plan-v610-682-mcp-admission). Owns stdio spawn, private admission,
 * coalesced connect, capability cache, per-session idle disconnect,
 * generation-owned teardown and a guarded, generation-bound callRaw.
 *
 * An admitted MCP session is one whose connect, discovery, protocol capture
 * and postConnectAssertion all succeeded for the current generation; only
 * then do isConnected, getCapabilities and callRaw see it.
 *
 * Hooks: preCallGate (rejects first), postConnectAssertion (private client and
 * frozen admission; throws to fail closed), authorizeCall (per call, over an
 * immutable request snapshot), runtimeGuard (shape check BEFORE isError).
 * Section 4 razor: ≤ 250 LoC (helpers: mcpSession, mcpDiscovery,
 * protocolCaptureTransport, mcpDeadline, mcpClient).
 */

import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

import * as fs from 'fs';
import * as path from 'path';
import { isTrustedAbsolute } from '../../shared/exec/trustedExecutable';
import { IdleScheduler, DEFAULT_IDLE_DISCONNECT_MS, type IdleSchedulerOptions } from './idle-scheduler';
import { newMcpClient } from './mcpClient';
import { discover, type McpToolDeclaration } from './mcpDiscovery';
import { withDeadline } from './mcpDeadline';
import { McpSessionOwner, type McpSession, type McpSessionIdle } from './mcpSession';
import { ProtocolCaptureTransport } from './protocolCaptureTransport';

/**
 * B211 (review delta LD14 (d)): the real transport starts its command through
 * cross-spawn, which on Windows searches the cwd for a bare name and runs a
 * .cmd/.bat through cmd.exe. Only a drive-absolute, existing regular file (and
 * on win32 an .exe) is launched; checked on every connect, idle reconnects too.
 */
export function assertLaunchableCommand(command: string, errorPrefix: string): void {
  const refuse = (why: string): never => { throw new Error(`${errorPrefix}: refusing to launch ${command}: ${why}`); };
  if (typeof command !== 'string' || !isTrustedAbsolute(command)) refuse('not an absolute path');
  if (process.platform === 'win32' && path.extname(command).toLowerCase() !== '.exe') refuse('not an .exe');
  let isFile = false;
  try { isFile = fs.statSync(command).isFile(); } catch { /* missing */ }
  if (!isFile) refuse('not an existing regular file');
}

/** Frozen admission record handed to postConnectAssertion (defensive copies). */
export interface McpAdmission {
  readonly protocolVersion?: string;
  readonly declarations: readonly McpToolDeclaration[];
  readonly capabilities: ReadonlySet<string>;
}

export interface McpCallOptions {
  signal?: AbortSignal;
  /** Call deadline; defaults to 30000 ms in strict mode, the SDK's 60000 ms otherwise. */
  timeoutMs?: number;
}

export interface McpClientHostOptions {
  /** The name this client gives the server. */
  clientName: string;
  /** Defaults to `'1.0.0'`. */
  clientVersion?: string;
  /** Used in callRaw error messages, e.g. `'bicameral tool'` or `'open-design tool'`. */
  errorPrefix: string;
  /** Thrown by callRaw when called before connect. */
  notConnectedMessage: string;
  command: string;
  args?: string[];
  cwd: string;
  /** Extra env vars for the spawned subprocess (merged with SDK defaults). */
  env?: Record<string, string>;
  /** Idle disconnect TTL in ms. 0 disables. Default `DEFAULT_IDLE_DISCONNECT_MS`. */
  idleDisconnectMs?: number;
  /** Strict discovery (LD4): fail admission on any malformed or paginated listing. */
  requireCapabilities?: boolean;
  /** Admission phase deadlines (LD5); default 60000 ms, or 15000/10000/10000 in strict mode. */
  connectTimeoutMs?: number;
  listTimeoutMs?: number;
  assertionTimeoutMs?: number;
  /** Optional pre-call gate. Throws to reject the call before anything else. */
  preCallGate?: (name: string) => void;
  /** Optional post-connect assertion. Runs after discovery, before publication. Throws to fail closed. */
  postConnectAssertion?: (client: Client, admission: McpAdmission) => void | Promise<void>;
  /** Optional per-call authorization over the immutable request snapshot. Throws to refuse. */
  authorizeCall?: (name: string, args: Readonly<Record<string, unknown>>, signal?: AbortSignal) => void | Promise<void>;
  /** Optional runtime guard. Runs on every callRaw response BEFORE the `isError` check. */
  runtimeGuard?: (raw: unknown, name: string) => void;
  /** Test seam: override the underlying MCP client (mocks). */
  clientFactory?: () => Client;
  /** Test seam: override the transport constructor. */
  transportFactory?: (command: string, args: string[], cwd: string) => StdioClientTransport;
  /** Test seam: override the per-session idle scheduler. */
  idleFactory?: (opts: IdleSchedulerOptions) => McpSessionIdle;
}

interface ToolCallShape { content?: Array<{ type?: string; text?: string }>; isError?: boolean }

const LEGACY_MS = 60000; // SDK DEFAULT_REQUEST_TIMEOUT_MSEC (1.32.0)
const STRICT_MS = { connect: 15000, list: 10000, assertion: 10000, call: 30000 };

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value as Record<string, unknown>)) deepFreeze(v);
  }
  return value;
}

export class McpClientHost {
  private readonly owner = new McpSessionOwner();
  private connectPromise: Promise<void> | null = null;
  private readonly opts: McpClientHostOptions;

  constructor(opts: McpClientHostOptions) { this.opts = opts; }

  isConnected(): boolean { return this.owner.admitted() !== null; }

  /** Defensive copy of the admitted capability set (empty while pending). */
  getCapabilities(): Set<string> { return new Set(this.owner.admitted()?.capabilities ?? []); }

  async connect(): Promise<void> {
    if (this.connectPromise) return this.connectPromise;
    if (this.isConnected()) return;
    const pending = this.doConnect().finally(() => { if (this.connectPromise === pending) this.connectPromise = null; });
    this.connectPromise = pending;
    return pending;
  }

  async disconnect(): Promise<void> {
    const session = this.owner.peek();
    if (session) await this.owner.close(session);
  }

  private limit(phase: keyof typeof STRICT_MS): number {
    const explicit = { connect: this.opts.connectTimeoutMs, list: this.opts.listTimeoutMs, assertion: this.opts.assertionTimeoutMs, call: undefined }[phase];
    return explicit ?? (this.opts.requireCapabilities === true ? STRICT_MS[phase] : LEGACY_MS);
  }

  private makeTransport(): ProtocolCaptureTransport {
    if (!this.opts.transportFactory) assertLaunchableCommand(this.opts.command, this.opts.errorPrefix);
    const inner = this.opts.transportFactory
      ? this.opts.transportFactory(this.opts.command, this.opts.args ?? [], this.opts.cwd)
      : new StdioClientTransport({
          command: this.opts.command,
          args: this.opts.args ?? [],
          cwd: this.opts.cwd,
          // StdioClientTransport restricts inherited env to an allowlist; any
          // extra vars (e.g. ELECTRON_RUN_AS_NODE) must be passed explicitly.
          ...(this.opts.env ? { env: this.opts.env } : {}),
        });
    return new ProtocolCaptureTransport(inner);
  }

  private makeIdle(session: () => McpSession): McpSessionIdle {
    const opts: IdleSchedulerOptions = {
      idleMs: this.opts.idleDisconnectMs ?? DEFAULT_IDLE_DISCONNECT_MS,
      onIdle: () => { const s = session(); if (this.owner.isCurrent(s)) void this.owner.close(s); },
    };
    return this.opts.idleFactory ? this.opts.idleFactory(opts) : new IdleScheduler(opts);
  }

  private assertCurrent(session: McpSession, message: string): void {
    if (!this.owner.isCurrent(session)) throw new Error(message);
  }

  private async doConnect(): Promise<void> {
    const transport = this.makeTransport();
    const client = this.opts.clientFactory
      ? this.opts.clientFactory()
      : newMcpClient(this.opts.clientName, this.opts.clientVersion);
    const session = this.owner.begin(client, transport, (s) => this.makeIdle(s));
    // Set before connect so the SDK chains it (Protocol.connect keeps the prior onclose).
    transport.onclose = () => this.owner.externalClose(session);
    try {
      await this.admit(session);
    } catch (err) {
      await this.owner.close(session);
      throw err;
    }
  }

  private async admit(session: McpSession): Promise<void> {
    const revoked = this.opts.notConnectedMessage;
    const prefix = this.opts.errorPrefix;
    const strict = this.opts.requireCapabilities === true;
    const connectMs = this.limit('connect');
    await withDeadline(session.client.connect(session.transport, { timeout: connectMs }), connectMs, `${prefix} connect`);
    this.assertCurrent(session, revoked);
    const found = await discover(session.client, strict, this.limit('list'), prefix);
    this.assertCurrent(session, revoked);
    const protocolVersion = session.transport.protocolVersion;
    if (strict && protocolVersion === undefined) throw new Error(`${prefix}: negotiated protocol version unknown`);
    session.capabilities = found.capabilities;
    session.declarations = found.declarations;
    session.protocolVersion = protocolVersion;
    if (this.opts.postConnectAssertion) {
      const admission: McpAdmission = Object.freeze({
        protocolVersion, declarations: deepFreeze(structuredClone(found.declarations)), capabilities: new Set(found.capabilities),
      });
      const assertMs = this.limit('assertion');
      const assertion = Promise.resolve().then(() => this.opts.postConnectAssertion?.(session.client, admission));
      await withDeadline(assertion, assertMs, `${prefix} postConnectAssertion`);
    }
    this.assertCurrent(session, revoked);
    session.admitted = true; // publication: no await between the check above and this line
  }

  /** Generic call. Subclasses typically override only to re-assert a narrower
   *  return type (the host runs their runtimeGuard so the cast is sound). */
  async callRaw(name: string, args: Record<string, unknown>, options: McpCallOptions = {}): Promise<unknown> {
    // preCallGate runs BEFORE the not-connected check so gate-rejected calls
    // never reach idle.beginCall (preserved from Open Design's v1.1 invariant).
    if (this.opts.preCallGate) this.opts.preCallGate(name);
    const session = this.owner.admitted();
    if (!session) throw new Error(this.opts.notConnectedMessage);
    const changed = `${this.opts.errorPrefix} session changed during call`;
    const snapshot = deepFreeze(structuredClone({ name, args }));
    if (this.opts.authorizeCall) {
      await this.opts.authorizeCall(snapshot.name, snapshot.args, options.signal);
      this.assertCurrent(session, changed);
    }
    session.idle.beginCall();
    try {
      const timeout = options.timeoutMs ?? this.limit('call');
      const request = session.client.callTool({ name: snapshot.name, arguments: snapshot.args }, undefined, { signal: options.signal, timeout });
      const raw = await withDeadline(request, timeout, `${this.opts.errorPrefix} ${name}`, undefined, options.signal);
      this.assertCurrent(session, changed);
      if (this.opts.runtimeGuard) this.opts.runtimeGuard(raw, name);
      this.assertCurrent(session, changed);
      return this.interpret(raw, name);
    } finally {
      session.idle.endCall();
    }
  }

  private interpret(raw: unknown, name: string): unknown {
    const result = raw as ToolCallShape;
    if (result.isError) {
      const detail = result.content?.[0]?.text;
      const msg = typeof detail === 'string' && detail.length > 0
        ? `${this.opts.errorPrefix} ${name} reported isError=true: ${detail.slice(0, 200)}`
        : `${this.opts.errorPrefix} ${name} reported isError=true`;
      throw new Error(msg);
    }
    return raw;
  }
}
