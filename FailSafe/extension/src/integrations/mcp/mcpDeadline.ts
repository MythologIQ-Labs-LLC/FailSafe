/**
 * mcpDeadline: monotonic deadline race for McpClientHost admission phases
 * and calls (plan-v610-682-mcp-admission LD5, LD6).
 *
 * The result settles once. The work is rejected when the deadline timer
 * fires, when an optional abort signal fires, or when the work settles after
 * the deadline has already passed on the monotonic clock, so a timer that
 * fires late can never let a late completion through. A deadline only stops
 * FailSafe waiting; it does not prove the server stopped the work.
 */

export interface DeadlineClock {
  /** Monotonic milliseconds (default `performance.now`). */
  now: () => number;
  /** Schedules `fn` after `ms`; returns a cancel function. */
  schedule: (fn: () => void, ms: number) => () => void;
}

const defaultClock: DeadlineClock = {
  now: () => performance.now(),
  schedule: (fn, ms) => { const t = setTimeout(fn, ms); return () => clearTimeout(t); },
};

export class McpDeadlineError extends Error {}

export function withDeadline<T>(
  work: Promise<T>,
  ms: number,
  label: string,
  clock: DeadlineClock = defaultClock,
  signal?: AbortSignal,
): Promise<T> {
  const start = clock.now();
  return new Promise<T>((resolve, reject) => {
    let done = false;
    const finish = (fn: () => void): void => {
      if (done) return;
      done = true;
      cancel();
      signal?.removeEventListener('abort', onAbort);
      fn();
    };
    const expire = (): void => finish(() => reject(new McpDeadlineError(`${label} deadline of ${ms} ms exceeded`)));
    const onAbort = (): void => finish(() => reject(new McpDeadlineError(`${label} aborted`)));
    const cancel = clock.schedule(expire, ms);
    // Observe the work before any early abort, so its rejection is never unhandled.
    work.then(
      (value) => (clock.now() - start >= ms ? expire() : finish(() => resolve(value))),
      (err: unknown) => finish(() => reject(err)),
    );
    if (signal?.aborted) { onAbort(); return; }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
