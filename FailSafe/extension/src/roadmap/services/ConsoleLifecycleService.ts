/** ConsoleLifecycleService — owns start/stop/server-registry/WebSocket setup
 *  for ConsoleServer. Extracted from ConsoleServer.ts (Phase 60 §0). */
import * as path from "path";
import * as fs from "fs";
import * as net from "net";
import express from "express";
import { Server as HttpServer } from "http";
import { WebSocketManager } from "./WebSocketManager";
import { registerServer, markDisconnected } from "./ServerRegistry";
import type { HubSnapshotService } from "./HubSnapshotService";
import type { PlanManager } from "../../qorelogic/planning/PlanManager";
import type { WorkspaceMutationBus, MutationDisposable } from "../../shared/WorkspaceMutationBus";

export interface ConsoleLifecycleDeps {
  app: express.Application;
  port: number;
  host: string;
  workspaceRoot: string;
  wsManager: WebSocketManager;
  hub: HubSnapshotService;
  planManager: PlanManager;
  broadcast: (d: Record<string, unknown>) => void;
  /** Optional WorkspaceMutationBus (B192 remediation). When provided,
   *  watchMetaLedger routes through the shared bus; otherwise falls back
   *  to direct fs.watch (back-compat). */
  mutationBus?: WorkspaceMutationBus;
}

export class ConsoleLifecycleService {
  private server: HttpServer | null = null;
  private actualPort: number;
  /** The port this Console wrote to the shared registry, until it is marked disconnected. */
  private registeredPort: number | null = null;
  private ledgerWatcher: fs.FSWatcher | null = null;
  private ledgerDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  private ledgerWatcherDisposable: MutationDisposable | null = null;
  private starting: Promise<void> | null = null;
  private startGeneration = 0;

  constructor(private readonly deps: ConsoleLifecycleDeps) {
    this.actualPort = deps.port;
  }

  getPort(): number { return this.actualPort; }
  getServer(): HttpServer | null { return this.server; }

  async start(): Promise<void> {
    if (this.server?.listening) return;
    // A second activation must join the first probe/bind, not race it.
    if (this.starting) return this.starting;
    const generation = ++this.startGeneration;
    const startup = this.startBound(generation);
    this.starting = startup;
    try { await startup; }
    finally { if (this.starting === startup) this.starting = null; }
  }

  private async startBound(generation: number): Promise<void> {
    // Local until this attempt has bound: a cancelled older probe must not
    // overwrite the port of the start that replaced it (#471).
    const probedPort = await this.findAvailablePort(this.deps.port);
    if (generation !== this.startGeneration) {
      throw new Error("Roadmap server startup cancelled");
    }

    // EADDRINUSE can occur between probing and binding. Do not begin the
    // WebSocket service, ledger watcher, registry, or readiness checkpoint
    // until the HTTP server has emitted the actual listening event (#471).
    const server = await listenOnce(this.deps.app, probedPort, this.deps.host);
    // stop() may have been called while the asynchronous bind was pending.
    // Never register a listener or claim readiness after that cancellation.
    if (generation !== this.startGeneration) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      throw new Error("Roadmap server startup cancelled");
    }
    this.server = server;
    this.actualPort = probedPort;
    const address = server.address();
    let boundHost = this.deps.host;
    if (address && typeof address !== "string") {
      this.actualPort = address.port;
      boundHost = address.address;
    }
    try {
      this.announceListening(boundHost);
    } catch (error) {
      this.undoStart();
      throw error;
    }
    console.log(`Roadmap server: http://localhost:${this.actualPort}`);
  }

  /** A bound server whose services did not start must not keep answering, and the next
   *  start() must not take it for a finished one. The caller gets the start error; a
   *  cleanup error is only logged, so it cannot replace the cause (#471). */
  private undoStart(): void {
    try { this.stop(); } catch (error) { console.error("Console start was undone with errors:", error); }
  }

  /** Start the services that need a bound listener, then record transport readiness. */
  private announceListening(boundHost: string): void {
    this.setupWebSocket();
    this.watchMetaLedger();
    registerServer({
      port: this.actualPort,
      workspaceName: path.basename(this.deps.workspaceRoot),
      workspacePath: this.deps.workspaceRoot,
      pid: process.pid,
      startedAt: new Date().toISOString(),
    });
    this.registeredPort = this.actualPort;
    // A successful bind is transport readiness, NOT a passing policy audit:
    // nothing was validated, so the record is "proposed" with an UNKNOWN
    // verdict, and it names the listener that is actually bound (v6.0.8, #471).
    this.deps.hub.recordCheckpoint({
      checkpointType: "snapshot.created", actor: "system",
      phase: this.deps.hub.inferPhaseKeyFromPlan(this.deps.planManager.getActivePlan()),
      status: "proposed", policyVerdict: "UNKNOWN", evidenceRefs: [],
      payload: { source: "roadmap-server.start", transport: "listening", host: boundHost, port: this.actualPort },
    });
  }

  stop(): void {
    ++this.startGeneration; // invalidate an unfinished probe/listen
    this.starting = null; // permit a fresh start without joining a cancelled attempt
    const errors: Error[] = [];
    // Each step runs even when an earlier one failed: an unwritable registry
    // must not leave the server listening (#471). The failures are thrown at the end.
    const attempt = (step: string, run: () => void) => {
      try { run(); } catch (e) { errors.push(new Error(`${step}: ${e instanceof Error ? e.message : String(e)}`)); }
    };
    attempt("server registry", () => this.leaveRegistry());
    attempt("ledger watcher", () => this.ledgerWatcher?.close());
    this.ledgerWatcher = null;
    attempt("shared ledger watcher", () => this.ledgerWatcherDisposable?.dispose());
    this.ledgerWatcherDisposable = null;
    if (this.ledgerDebounceTimer) clearTimeout(this.ledgerDebounceTimer);
    this.ledgerDebounceTimer = null;
    attempt("WebSocket", () => this.deps.wsManager.close());
    attempt("HTTP server", () => this.server?.close());
    this.server = null;
    if (errors.length > 0) {
      throw new AggregateError(errors, `Console cleanup failed: ${errors.map((e) => e.message).join("; ")}`);
    }
  }

  /** The port is kept for a later stop() when the registry could not be written. By then another
   *  window can have taken it, so only this Console's own row is marked. */
  private leaveRegistry(): void {
    if (this.registeredPort === null) return;
    markDisconnected(this.registeredPort, { pid: process.pid, workspacePath: this.deps.workspaceRoot });
    this.registeredPort = null;
  }

  private setupWebSocket(): void {
    if (!this.server) return;
    this.deps.wsManager.setup(this.server, (ws) => {
      this.deps.hub.buildHubSnapshot().then((hub) => {
        ws.send(JSON.stringify({ type: "init", payload: hub }));
      });
    });
  }

  private watchMetaLedger(): void {
    const ledgerPath = path.join(this.deps.workspaceRoot, "docs", "META_LEDGER.md");
    if (!fs.existsSync(ledgerPath)) return;
    // B192 remediation: prefer the shared WorkspaceMutationBus when wired.
    // Bus internally applies its own debounce; we pass 1500ms to preserve
    // the historical behavior of this specific watcher.
    if (this.deps.mutationBus) {
      this.ledgerWatcherDisposable = this.deps.mutationBus.registerWatcher(
        ledgerPath,
        () => this.broadcastLedgerChange(),
        1500,
      );
      return;
    }
    // Fall-back path (back-compat for callers that don't provide a bus).
    try {
      this.ledgerWatcher = fs.watch(ledgerPath, () => {
        if (this.ledgerDebounceTimer) clearTimeout(this.ledgerDebounceTimer);
        this.ledgerDebounceTimer = setTimeout(() => {
          this.broadcastLedgerChange();
        }, 1500);
      });
    } catch { /* File watcher unsupported — degrade silently */ }
  }

  /** Broadcast on META_LEDGER mutation: hub.refresh for the existing console
   *  surfaces + tracker.refresh so the Development Tracker (Tracker v1.1) re-fetches
   *  its freshly-generated model. */
  private broadcastLedgerChange(): void {
    this.deps.broadcast({ type: "hub.refresh" });
    this.deps.broadcast({ type: "tracker.refresh" });
  }

  private async findAvailablePort(preferred: number): Promise<number> {
    if (await this.isPortAvailable(preferred)) return preferred;
    for (let offset = 1; offset <= 10; offset++) {
      const candidate = preferred + offset;
      if (await this.isPortAvailable(candidate)) {
        console.log(`Port ${preferred} in use, using ${candidate}`);
        return candidate;
      }
    }
    throw new Error(`No available Roadmap server port in range ${preferred}..${preferred + 10}`);
  }

  private isPortAvailable(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.once("error", () => resolve(false));
      server.once("listening", () => server.close(() => resolve(true)));
      server.listen(port, this.deps.host);
    });
  }
}

/** Resolve with the server only once it emits "listening"; reject on a bind error. */
function listenOnce(app: express.Application, port: number, host: string): Promise<HttpServer> {
  return new Promise<HttpServer>((resolve, reject) => {
    let candidate: HttpServer;
    try {
      candidate = app.listen(port, host);
    } catch (error) {
      reject(error);
      return;
    }
    const onListening = () => {
      candidate.removeListener("error", onError);
      resolve(candidate);
    };
    const onError = (error: Error) => {
      candidate.removeListener("listening", onListening);
      reject(error);
    };
    candidate.once("listening", onListening);
    candidate.once("error", onError);
  });
}
