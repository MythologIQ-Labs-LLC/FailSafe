/**
 * ProtocolCaptureTransport: wraps every MCP client transport before
 * `client.connect` so the host learns the negotiated protocol version
 * (plan-v610-682-mcp-admission LD3; #463 program plan LD25 (f)).
 *
 * The SDK passes the negotiated version only through `setProtocolVersion`
 * (sdk dist/cjs/client/index.js 303-304), which the stdio transport lacks.
 * The wrapper records it and forwards it when the inner transport has the
 * method. It installs its own message, close and error handlers on the inner
 * transport at construction and forwards each to the matching callback on
 * itself, so the SDK's handlers (assigned on the wrapper by `client.connect`)
 * and the host's teardown handler both see inner-transport events.
 */
import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';

export class ProtocolCaptureTransport implements Transport {
  onclose?: Transport['onclose'];
  onerror?: Transport['onerror'];
  onmessage?: Transport['onmessage'];
  /** Negotiated protocol version, once the SDK reports it. */
  protocolVersion?: string;

  constructor(private readonly inner: Transport) {
    inner.onmessage = (message, extra) => this.onmessage?.(message, extra);
    inner.onclose = () => this.onclose?.();
    inner.onerror = (error) => this.onerror?.(error);
  }

  get sessionId(): string | undefined { return this.inner.sessionId; }

  start(): Promise<void> { return this.inner.start(); }

  send(...args: Parameters<Transport['send']>): Promise<void> { return this.inner.send(...args); }

  close(): Promise<void> { return this.inner.close(); }

  setProtocolVersion(version: string): void {
    this.protocolVersion = version;
    this.inner.setProtocolVersion?.(version);
  }
}
