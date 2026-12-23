/**
 * Child process for staleRecovery.test.ts (not a suite).
 *
 * Usage: node staleRecoveryChild.js <mode> <workspace> <tag A|B> <staleMs>
 *
 * It runs the real product code. Only fs calls are paused, on signal files in
 * the workspace, to force one ordering between two processes:
 *
 * - window:   B judges the old lock stale, then waits until A took the lock
 *             and is about to save.
 * - identity: B judges the old lock stale, then waits until A made its new
 *             lock directory; A waits there until B made one too.
 * - stall:    A waits before its rename until B took over and saved.
 * - exit:     A keeps an expired lock and exits once B took over.
 *
 * Prints "ready", waits for <workspace>/go, then prints one JSON result line.
 */

import * as fs from "fs";
import * as path from "path";
import { acquireFileLock, FileLock } from "../../../shared/fileLock/crossProcessLock";
import { RiskStore } from "../../../shared/risk-store";

export interface ChildLog { tag: string; result: string; log: Array<{ at: number; what: string }> }

const [mode, ws, tag, staleArg] = process.argv.slice(2);
const staleMs = Number(staleArg);
const target = path.join(ws, ".failsafe", "risks", "risks.json");
const lockDir = `${target}.lock`;
const other = tag === "A" ? "B" : "A";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const patched = require("fs") as Record<string, unknown>;
const real = { ...fs };
const log: ChildLog["log"] = [];
const done = new Set<string>();

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function note(what: string): void {
  log.push({ at: performance.timeOrigin + performance.now(), what });
}

function signal(name: string): void {
  real.writeFileSync(path.join(ws, name), "");
}

/** Wait for the other process; a wait that runs out is logged, so a test can tell. */
function waitFor(name: string, ms: number): void {
  const deadline = Date.now() + ms;
  while (!real.existsSync(path.join(ws, name))) {
    if (Date.now() > deadline) { note(`gave up on ${name}`); return; }
    sleepSync(1);
  }
}

function first(step: string): boolean {
  if (done.has(step)) return false;
  done.add(step);
  return true;
}

const inLock = (p: unknown): boolean => String(p) === lockDir || String(p).startsWith(lockDir + path.sep);

/** B stops at its first removal in the old lock: it has judged it stale by then. */
function pauseRemovals(name: "rmdirSync" | "unlinkSync"): void {
  patched[name] = (p: fs.PathLike, ...rest: unknown[]): void => {
    if (inLock(p) && tag === "B" && first("remove")) {
      note("judged stale");
      signal("B.judged");
      waitFor(mode === "identity" ? "A.mkdir" : "A.rename", 5000);
    }
    (real[name] as (q: fs.PathLike, ...r: unknown[]) => void)(p, ...rest);
    if (inLock(p)) note("removed");
  };
}

function pauseMkdir(): void {
  patched.mkdirSync = (p: fs.PathLike, options?: fs.MakeDirectoryOptions): string | undefined => {
    const made = real.mkdirSync(p, options);
    if (String(p) === lockDir) {
      note("made lock");
      signal(`${tag}.mkdir`);
      if (mode === "identity" && tag === "A" && first("mkdir")) waitFor("B.mkdir", 1000);
    }
    return made;
  };
}

function pauseRename(): void {
  patched.renameSync = (from: fs.PathLike, to: fs.PathLike): void => {
    if (String(to) === target && first("rename")) {
      note("about to save");
      signal(`${tag}.rename`);
      if (mode === "stall" && tag === "A") waitFor("B.saved", 15000);
      if (mode !== "stall") waitFor(`${other}.rename`, 1000);
      if (mode !== "stall" && tag === "B") waitFor("A.saved", 1000);
    }
    real.renameSync(from, to);
    if (String(to) === target) { note("saved"); signal(`${tag}.saved`); }
  };
}

function update(): string {
  const store = new RiskStore(ws, { staleMs, lockTimeoutMs: 15000 });
  if (tag === "A" && mode !== "stall") waitFor("B.judged", 10000);
  if (tag === "B" && mode === "stall") waitFor("A.rename", 10000);
  try {
    store.mutate((doc) => { doc.risks.push({ id: tag }); });
    return "SAVED";
  } catch (error) {
    return (error as { code?: string }).code ?? String(error);
  }
}

function lockForExit(): FileLock {
  const fail = (code: string) => (): Error => Object.assign(new Error(code), { code });
  return acquireFileLock(target, {
    timeoutMs: 15000, staleMs, label: "test",
    errors: { timeout: fail("TIMEOUT"), blocked: fail("BLOCKED"), lost: fail("LOCK_LOST"), reentrant: fail("REENTRANT") },
  });
}

function exitWithExpiredLock(): string {
  if (tag === "A") {
    lockForExit();
    signal("A.held");
    waitFor("B.held", 15000);
    signal("A.exiting");
    process.exit(0);
  }
  waitFor("A.held", 10000);
  const lock = lockForExit();
  signal("B.held");
  waitFor("A.exiting", 10000);
  waitFor("A.gone", 10000); // written by the test once A's exit was seen
  const present = real.existsSync(lockDir);
  try { lock.assertHeld(); } catch (error) { return `${(error as { code?: string }).code}, lock ${present}`; }
  lock.release();
  return `held, lock ${present}`;
}

function main(): void {
  console.log = console.info = console.warn = console.error = (): void => undefined;
  if (mode !== "exit") {
    pauseRemovals("rmdirSync");
    pauseRemovals("unlinkSync");
    pauseMkdir();
    pauseRename();
  }
  process.stdout.write("ready\n");
  waitFor("go", 20000);
  const result = mode === "exit" ? exitWithExpiredLock() : update();
  process.stdout.write(JSON.stringify({ tag, result, log } satisfies ChildLog) + "\n");
}

main();
