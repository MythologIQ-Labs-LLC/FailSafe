/**
 * #723 F2/F8: the Git commands a governed commit may run before the operator
 * answers the prompt. An allowlist, not a denylist: only the leading global
 * options that change nothing are stripped, and `-c` is stripped only for the
 * exact blanking values (core.fsmonitor=false, and filter.<d>.clean=,
 * filter.<d>.process=, filter.<d>.required=false for drivers <d> the same run's
 * `config -z --name-only --get-regexp ^filter\.` named). Test-only.
 * The status prefix requires `--ignore-submodules=all` (LD14), so a pre-consent
 * status that could enter a submodule and run its own filters is a violation.
 * Every index reader (`status`, `ls-files` in either form) must also carry the
 * exact `-c core.fsmonitor=false` pair among its leading options (LD15).
 */
import type { GitRunner } from '../../extension/governedCommit';

export interface RecordedCall { args: string[]; stdout: string }

/** Real (or shim) Git that appends every argv and its stdout to `log`. */
export function recordingRunner(inner: GitRunner, log: RecordedCall[]): GitRunner {
  return async (args, cwd) => {
    const result = await inner(args, cwd);
    log.push({ args: [...args], stdout: result.stdout });
    return result;
  };
}

const CONFIG_LIST = ['config', '-z', '--name-only', '--get-regexp', '^filter\\.'];

/** Each allowed command prefix; a token ending in `*` matches by string prefix, others exactly. */
export const PRE_CONSENT_PREFIXES: ReadonlyArray<ReadonlyArray<string>> = [
  CONFIG_LIST,
  ['rev-parse', '--is-inside-work-tree'],
  ['rev-parse', '--show-prefix'],
  ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--'],
  ['ls-files', '-z', '--', ':(literal)*'],
  ['ls-files', '--stage', '-z', '--', ':(literal)*'],
  ['hash-object', '--no-filters', '--'],
  ['remote', 'get-url', 'origin'],
  ['remote', 'get-url', '--push', '--all', 'origin'],
  ['check-ref-format', 'refs/heads/*'],
  ['rev-parse', '--verify', '--quiet', 'refs/remotes/origin/*'],
  ['rev-parse', '--verify', '--quiet', 'HEAD'],
  ['rev-parse', '--verify', '--quiet', 'refs/heads/*'],
  ['config', '--type=bool', '--get', 'core.filemode'],
];

/** Commands that read the index and can therefore start a configured fsmonitor hook. */
const INDEX_READERS = new Set(['status', 'ls-files']);

function tokenMatches(pattern: string, actual: string | undefined): boolean {
  if (actual === undefined) return false;
  return pattern.endsWith('*') ? actual.startsWith(pattern.slice(0, -1)) : actual === pattern;
}

export function matchesPrefix(prefix: ReadonlyArray<string>, args: string[]): boolean {
  return prefix.every((pattern, index) => tokenMatches(pattern, args[index]));
}

/** Filter drivers named by the run's own `config ... ^filter\.` output. */
export function namedDrivers(log: RecordedCall[]): Set<string> {
  const drivers = new Set<string>();
  for (const call of log.filter(entry => matchesPrefix(CONFIG_LIST, entry.args))) {
    for (const key of call.stdout.split('\0').filter(Boolean)) {
      const match = /^filter\.([\s\S]+)\.[^.]+$/.exec(key);
      if (match) drivers.add(match[1]);
    }
  }
  return drivers;
}

/** The argv after the exact harmless leading options, or null when another `-c` leads. */
export function stripHarmless(args: string[], drivers: Set<string>): string[] | null {
  const blanking = new Set(['core.fsmonitor=false', ...[...drivers].flatMap(driver =>
    [`filter.${driver}.clean=`, `filter.${driver}.process=`, `filter.${driver}.required=false`])]);
  let index = 0;
  while (index < args.length) {
    if (args[index] === '--no-optional-locks' || args[index] === '--no-replace-objects') { index += 1; continue; }
    if (args[index] !== '-c') break;
    if (!blanking.has(args[index + 1])) return null;
    index += 2;
  }
  return args.slice(index);
}

/** True when an index reader's stripped leading options lack the exact fsmonitor pair (LD15). */
function lacksFsmonitorGuard(args: string[], stripped: string[]): boolean {
  if (!INDEX_READERS.has(stripped[0])) return false;
  const leading = args.slice(0, args.length - stripped.length);
  return !leading.some((token, index) => token === '-c' && leading[index + 1] === 'core.fsmonitor=false');
}

/** Every recorded pre-consent argv that is not on the allowlist (empty means none). */
export function preConsentViolations(log: RecordedCall[]): string[] {
  const drivers = namedDrivers(log);
  return log.filter(entry => {
    const stripped = stripHarmless(entry.args, drivers);
    return stripped === null || lacksFsmonitorGuard(entry.args, stripped) ||
      !PRE_CONSENT_PREFIXES.some(prefix => matchesPrefix(prefix, stripped));
  }).map(entry => entry.args.join(' '));
}
