# Plan: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b))

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `0debfad1` (main, after #769)
**Branch**: `fix/528-t19b-dangling-symlink`
**Authorization**: owner authorization 17 (`.failsafe/governance/evidence/issue-528-t19b/OWNER-AUTHORIZATION-17.md`, sha256 4baf4165eb1a8ae93d413fa3f0b6bf74fd03fb269569dfc8c5c2fef1b97f4b9e) opens this lane; owner override authorization 18 (`OWNER-OVERRIDE-AUTHORIZATION-18.md` in the same folder, sha256 5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450) covers human_oversight of the audit and seal gates only. This plan gate is human_oversight absent.

No product code or test is committed on the branch until this plan has a PASS.

Iteration 1 (sha256 50a0cf7856a3706d0d39df31c7193503c6f2d79817af66182c1d5b2f67cf7337) is kept at `.failsafe/governance/evidence/issue-528-t19b/plan-iter1.md`.

**boundaries**:
- limitations: proved on Windows 11 with Node 24.19.0 and Developer Mode on (symlinks allowed); no POSIX host was run here, POSIX behaviour is taken from the open(2) contract and from the ubuntu `test:all` job that already runs T19; without symlink privilege the symlink tests (U1, U2, U3, U5, T19 (b)) skip, and say so, while U4, U6 and the junction test U7 still run; that creating a directory junction needs no privilege on Windows is documented Windows and libuv behaviour and was not shown on this host, where Developer Mode is on and was left on; a link planted in the window between the new check and the open is not closed on Windows (LD3)
- non_goals: the sibling file-creation sites that share the Windows gap (skillBackupFs.ts, nonceMarkers.ts, nonceStore.ts, trackerConfigWrite.ts, audioVaultIo.ts, lockOwner.ts:86, ArchitectureIndexBootstrap.ts, workspace-evidence-source.ts, openhands-evidence-file.ts) and the risk store's own atomic write through `shared/fileLock`; they are reviewed separately under #528; a shared creation helper; running T19 (b) on Windows CI
- exclusions: no `.github/workflows` change (a Windows CI step for `RiskStore.test.js` needs separate owner approval); no version bump, tag, release or publication; no change to T19 (a) to (d) or any existing test; no dependency change

## Open Questions

None.

## Changes since iteration 1

The independent audit refused iteration 1 (ledger #1298, `AUDIT-PLAN-iter1.md`). It upheld the design (LD2) and the citations.

- **B1** (specification-drift) U5 claimed green at the baseline, but its lstat seam does not run before the open at `0debfad1`, so it was red there. U5 now plants from an `fs.openSync` seam, a point both versions reach; prototyped green at the baseline and with LD2. D4 lists the baseline outcome of every test.
- **B2** (coverage-gap) A directory junction needs no privilege on Windows and is followed the same way. New test U7 plants one and runs without symlink privilege. F1, the limitations line, D1 and the CHANGELOG line now name junctions.
- **B3** LD3's rationale no longer says a planter could create the file itself (not true for a planter confined to the workspace that points outside it). The grounds are now the unpredictable name, not on disk before the open, and an outcome of an empty file only.

## What is wrong today

- **F1** On Windows, a dangling symlink or a directory junction planted at the drawn backup name makes `saveCorruptCopy` create an empty file at the link's target, outside `.failsafe/risks/`. Creating a junction needs no privilege by documented Windows and libuv behaviour (not shown on this host; see limitations), so this path does not depend on Developer Mode or symlink rights. That the open follows a junction was shown here (Judge probe `judge-probe-extra.out.txt`: `junction + exclusive open OK`, `outside created: true`). The later handle/name check refuses to write bytes, so no data leaks, but a file the store never owns is created wherever the link points.
- Cause: `writeFresh` opens the name with `O_WRONLY|O_CREAT|O_EXCL|NOFOLLOW`, where `NOFOLLOW` is `O_NOFOLLOW ?? 0`. Node on Windows defines no `O_NOFOLLOW` (and no other no-follow create flag), and an exclusive create there follows a dangling link and creates its target. A live link gives EEXIST, which is why only the dangling case shows.
- Introduced with #517 (`b653dab8`, `dac1973b`). T19 never ran on Windows: the only Windows step that touches the risk store runs `RiskStore.multiprocess.test.js`; `RiskStore.test.js` runs in `test:all` on ubuntu only.

Reproduced on this host at `0debfad1`:

- `red-T19-baseline-0debfad1.txt`: T19 (a), (c), (d) pass; (b) fails at `assert.equal(fs.existsSync(path.join(outside, 'absent.txt')), false)` with `true !== false`.
- `probe-root-cause.out.txt`: `O_NOFOLLOW undefined`; a raw exclusive open on a dangling link succeeds and creates the target; on a live link it gives EEXIST; `saveCorruptCopy` with the T19 (b) draws returns the third draw and leaves `absent.txt` (size 0) outside.

## Locked Decisions

- **LD1** The root cause is the create flags of `writeFresh`, as above.
  - grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'NOFOLLOW|CREATE_FLAGS' -> 24:const C = fs.constants as typeof fs.constants & { O_NOFOLLOW?: number; O_NONBLOCK?: number };
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'NOFOLLOW|CREATE_FLAGS' -> 25:const NOFOLLOW = C.O_NOFOLLOW ?? 0;
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'NOFOLLOW|CREATE_FLAGS' -> 26:const READ_FLAGS = C.O_RDONLY | NOFOLLOW | (C.O_NONBLOCK ?? 0);
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'NOFOLLOW|CREATE_FLAGS' -> 27:const CREATE_FLAGS = C.O_WRONLY | C.O_CREAT | C.O_EXCL | NOFOLLOW;
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'NOFOLLOW|CREATE_FLAGS' -> 175:    fd = fs.openSync(full, CREATE_FLAGS, 0o600);
  - `probe-root-cause.out.txt` line 1 on this host -> `platform win32 node v24.19.0 O_NOFOLLOW undefined`. The open flags Node defines here are `O_RDONLY O_WRONLY O_RDWR O_CREAT O_EXCL O_TRUNC O_APPEND UV_FS_O_FILEMAP` (`Object.keys(fs.constants)` filtered on `O_` and `UV_FS_O_`); none of them is a no-follow flag.
- **LD2** The fix: before the exclusive open, `writeFresh` refuses a name at which any entry exists, using the module's existing no-follow presence check `exists()` (lstat; ENOENT means absent; any other error throws UNSAFE_PATH). An lstat never follows the final component, so a dangling link, a live link, a hard link, a directory or a junction at the name all count as present, and the open is never reached for them.
  - grep evidence, one statement per line (line 44 is `throw unsafePath();`):
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE '^function exists|fs.lstatSync\(p\)|=== "ENOENT"\) return false' -> 38:function exists(p: string): boolean {
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE '^function exists|fs.lstatSync\(p\)|=== "ENOENT"\) return false' -> 40:    fs.lstatSync(p);
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE '^function exists|fs.lstatSync\(p\)|=== "ENOENT"\) return false' -> 43:    if (errorCode(error) === "ENOENT") return false;
  - Fail closed: a thrown UNSAFE_PATH from `exists()` inside `writeFresh` is caught by the loop in `saveCorruptCopy`, which moves on to the next draw, and after `COPY_ATTEMPTS` draws returns null (no copy; the UNREADABLE refusal still stands).
  - grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'COPY_ATTEMPTS|if \(writeFresh|A failed write is a failed copy' -> 28:const COPY_ATTEMPTS = 3;
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'COPY_ATTEMPTS|if \(writeFresh|A failed write is a failed copy' -> 217:  for (let attempt = 0; attempt < COPY_ATTEMPTS; attempt++) {
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'COPY_ATTEMPTS|if \(writeFresh|A failed write is a failed copy' -> 220:      if (writeFresh(full, bytes)) return full;
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE 'COPY_ATTEMPTS|if \(writeFresh|A failed write is a failed copy' -> 222:      // A failed write is a failed copy; the refusal itself still stands.
  - The open flags, the post-open `fstat`/`lstat` identity check and the byte write stay as they are. On POSIX the open already fails with EEXIST on any existing name (open(2): with O_CREAT and O_EXCL a symbolic link at the name is an existing file), so there the new check changes no outcome and adds one lstat per draw.
- **LD3** Residual, accepted: on Windows a link planted at the drawn name after the lstat and before the open is still followed, and an empty file can appear at its target. The post-open identity check still keeps every byte out of it, and the copy moves on to the next draw. It is accepted on two grounds. First, the name cannot be predicted and is not on disk before the open: it carries a 48-bit random suffix, so a planter must write the link at that exact name after the lstat and before the open, within one of three draws, without having seen the name. Second, the worst outcome is an empty file at a path the planter chose: no byte of the register reaches it. No Node API on Windows creates a file without following a link at its name, so closing the window needs a native addon, which this lane does not add. A unit test pins this residual (U5) so a change to it is seen; it plants the link at the point the window ends, the open itself, which exists at the baseline too.
- **LD4** Tests are added in a new file, `FailSafe/extension/src/test/shared/risk-store/riskDocument.copy.test.ts`, that calls `saveCorruptCopy` directly. `RiskStore.test.ts` is already 608 lines and is not touched; T19 (b) stays unchanged as the end-to-end proof.
  - grep evidence, one statement per line (line 354 is the same skip in T20):
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE "\(b\) planted symlinks|absent.txt'\)\), false|this.skip\(\)" -> 292:    test('(b) planted symlinks (dangling and live) are never followed', function () {
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE "\(b\) planted symlinks|absent.txt'\)\), false|this.skip\(\)" -> 300:        if ((e as NodeJS.ErrnoException).code === 'EPERM') this.skip();
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE "\(b\) planted symlinks|absent.txt'\)\), false|this.skip\(\)" -> 306:      assert.equal(fs.existsSync(path.join(outside, 'absent.txt')), false);
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE "\(b\) planted symlinks|absent.txt'\)\), false|this.skip\(\)" -> 354:        if ((e as NodeJS.ErrnoException).code === 'EPERM') this.skip();
  - The extension-host census picks the new file up without registration: grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/test/suite/index.ts | grep -nE "glob\('\*\*/\*\.test\.js'" -> 20:  const testFiles = await glob('**/*.test.js', { cwd: testsRoot });
- **LD5** Seams: the tests replace `fs.lstatSync` and `fs.openSync` on the `fs` module object, the pattern `RiskStore.test.ts` already uses, because `riskDocument.ts` calls `fs.*` through the module namespace.
  - grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE 'function patch|realFs\[name\] = impl' -> 22:function patch(name: string, impl: unknown): () => void {
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE 'function patch|realFs\[name\] = impl' -> 24:  realFs[name] = impl;
  - grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -nE '^import \* as fs' -> 13:import * as fs from "fs";
- **LD6** T19 (d) keeps working unchanged: its trap is planted by the patched `openSync`, after the lstat has seen the name absent, so the new check does not touch it.
  - grep evidence, one statement per line:
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE '\(d\) a copy handle|String\(p\) === trap' -> 321:    test('(d) a copy handle that is not the named file gets no bytes', () => {
    - git show 0debfad1:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -nE '\(d\) a copy handle|String\(p\) === trap' -> 327:        if (String(p) === trap) {
- **LD7** Razor: `riskDocument.ts` is 249 lines at the baseline and the change adds one line, so it ends at 250, the limit. The one-line docstring of `writeFresh` is reworded in place, not lengthened. `writeFresh` grows from 25 to 26 lines; nesting is unchanged.
  - `git show 0debfad1:FailSafe/extension/src/shared/risk-store/riskDocument.ts | grep -c ''` -> `249`
  - grep evidence, one statement per line:
    - git show 0debfad1:docs/ARCHITECTURE_PLAN.md | grep -nE '250 physical lines' -> 107:4. Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function, nesting depth three, and no nested ternaries.
- **LD8** No workflow change. Windows CI does not run `RiskStore.test.js` or the new file; that needs separate owner approval.
  - grep evidence, one statement per line:
    - git show 0debfad1:.github/workflows/cross-platform-compile.yml | grep -nE 'os: \[|risk-store' -> 23:        os: [ubuntu-latest, windows-latest, macos-latest]
    - git show 0debfad1:.github/workflows/cross-platform-compile.yml | grep -nE 'os: \[|risk-store' -> 66:          --file out/test/shared/risk-store/RiskStore.multiprocess.test.js
  - grep evidence, one statement per line:
    - git show 0debfad1:.github/workflows/pr-full-test.yml | grep -nE 'runs-on|run test:all' -> 29:    runs-on: ubuntu-24.04
    - git show 0debfad1:.github/workflows/pr-full-test.yml | grep -nE 'runs-on|run test:all' -> 48:          xvfb-run -a npm run test:all 2>&1 | tee full-test.log
    - git show 0debfad1:.github/workflows/pr-full-test.yml | grep -nE 'runs-on|run test:all' -> 55:            xvfb-run -a npm run test:all 2>&1 | tee -a full-test.log

## Alternatives rejected

Measured on this host in `probe-alternatives.out.txt` (each primitive aimed at a planted dangling link):

| Primitive | Result | Outside target created |
|---|---|---|
| `fs.linkSync(src, link)` | EEXIST | no |
| `fs.mkdirSync(link)` | EEXIST | no |
| `fs.copyFileSync(src, link, COPYFILE_EXCL)` | OK | yes |
| `fs.writeFileSync(link, ..., { flag: 'wx' })` | OK | yes |
| exclusive open of a temp name that is a planted link | OK | yes |
| lstat, then skip | refused | no |

- **A2: write a random temp file in the same folder, `fs.linkSync` it to the final name, unlink the temp.** The publish step is safe: a hard link never follows and fails on any existing name (row 1; the read-only review of the sibling sites found the same). But the temp file is itself created with an exclusive open at a name in the same folder, and on Windows that open follows a link planted at the temp name exactly as today (row 5). The temp name therefore needs the same lstat check, and the same window remains, only moved from the final name to the temp name. For this site it closes nothing more than LD2, and it adds: a second name and its cleanup on every failure path; a crash between link and unlink that leaves the copy with two links, which `findExistingCopy` then skips (`nlink !== 1n`) until the sweep removes the temp; a hard dependency on hard-link support, so on FAT32, exFAT and some network shares the copy, which works today, would be lost (fail closed, but a regression); and T19 (d) would no longer reach its trap, because the final name is never opened. Rejected for this lane. A shared helper for the sibling sites, if one is made there, needs the same lstat check on its temp name; that is reported to the #528 sibling review, not fixed here.
- **A3: create a private folder with `mkdtemp` (row 2: mkdir never follows), create the file inside, link it out.** The create inside the new folder is the same open; the window moves into the new folder. More states, nothing closed. Rejected.
- **A4: `copyFileSync` with `COPYFILE_EXCL`.** Follows the link (row 3). Rejected.
- **A5: after the open, detect that the name is a link and delete the file that was created at its target.** That deletes a file outside the store through a path the planter controls, which is a worse primitive than the one being removed. Rejected.

## Phase 1: tests first (red at the baseline)

### Affected Files

- `FailSafe/extension/src/test/shared/risk-store/riskDocument.copy.test.ts` - NEW, mocha `tdd`, about 120 lines. Each test makes a fresh temp folder with `risks/` and `outside/`, writes `risks/risks.json` with torn bytes, and calls `saveCorruptCopy(risksPath, bytes, 1n, draws)` with injected draws `d1`, `d2`, `d3`. Symlink tests skip on EPERM from `fs.symlinkSync` with a skip reason naming missing symlink privilege. The junction test U7 does not skip: a junction needs no privilege on Windows, and on POSIX `fs.symlinkSync(..., 'junction')` makes a plain symlink, which the existing open already refuses.

### Unit Tests

- **U1** a dangling link at draw 1: returns the draw-2 path, whose bytes equal the input; the link's target outside does not exist afterwards; the entry at draw 1 is still a symlink with the same `readlinkSync` text. Red at the baseline on Windows (target created).
- **U2** a live link at draw 1: returns draw 2; the target outside keeps its bytes. Green at the baseline (EEXIST); guards LD2 against a regression.
- **U3** dangling links at all three draws: returns null; nothing exists at any of the three targets; no regular file named `risks.json.corrupt-*` exists in `risks/`. Red at the baseline on Windows (three targets created).
- **U4** lstat of draw 1 fails with EACCES (seam LD5): `fs.openSync` is never called with the draw-1 path; returns draw 2 with the input bytes; no entry named draw 1 exists. No symlink needed, so it runs on every host. Red at the baseline (the open happens, and an empty draw-1 file is left behind).
- **U5** the residual of LD3: an `fs.openSync` seam plants a dangling link at draw 1 just before the real open of draw 1 runs, as a planter winning the window would. Returns draw 2 with the input bytes; the seam fired; draw 1 is still a symlink; the target outside either does not exist (POSIX) or has size 0 (Windows). Green at the baseline and after Phase 2, because the open is reached for draw 1 in both (at the baseline there is no lstat before it, after Phase 2 the lstat saw the name absent). Iteration 1 planted from an lstat seam instead; at the baseline no lstat runs before the open, so that version was red there (Judge prototype `judge-proto-tests-0debfad1.out.txt`, `base U5 FAIL`). The open-seam version was prototyped against the compiled baseline and a copy with the LD2 line: `governor-proto-iter2.out.txt`, `base U5-open-seam PASS`, `fixed U5-open-seam PASS`, target on Windows of size 0 in both.
- **U6** an empty folder: returns draw 1 with the input bytes, `nlink` 1. Green before and after; the check does not break the normal path.
- **U7** a directory junction at draw 1 that points at an absent folder outside: returns draw 2 with the input bytes; the junction's target is not created; draw 1 is still a link (`lstatSync(...).isSymbolicLink()`). Runs without symlink privilege. Red at the baseline on Windows (target created), green after Phase 2: `governor-proto-iter2.out.txt`, `base U7-junction FAIL: junction target created true !== false`, `fixed U7-junction PASS`; the Judge's J1 shows the same.
- T19 (b) in `RiskStore.test.ts`, unchanged: red at the baseline on this host, green after Phase 2.

## Phase 2: refuse an occupied name before the exclusive open

### Affected Files

- `FailSafe/extension/src/shared/risk-store/riskDocument.ts` - `writeFresh` gains `if (exists(full)) return false;` as its first statement; its docstring line becomes `/** Write bytes into a brand-new file: no entry may hold the name, and handle and name must agree. */` (still one line). 249 -> 250 lines.

### Changes

- No signature changes. `saveCorruptCopy` keeps its signature and its only caller, `RiskStore.refuseUnreadable`, is untouched.
  - git show 0debfad1:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -nE 'saveCorruptCopy\(' -> 206:    const bak = saveCorruptCopy(this.risksPath, raw, nlink, this.seams.randomSuffix);

## Phase 3: records

### Affected Files

- `docs/FEATURE_INDEX.md` - row FX972: the test column gains `src/test/shared/risk-store/riskDocument.copy.test.ts`; the notes gain one sentence: on Windows, a link at a backup name is now refused before the create (#528, T19 (b)).
- `FailSafe/extension/CHANGELOG.md` - `[Unreleased]` / `### Fixed`: one line: on Windows, saving a copy of an unreadable risk register no longer creates an empty file where a symbolic link or a directory junction planted in `.failsafe/risks/` points; a junction needs no special rights to create (#528).

## Section 4 Razor

- `riskDocument.ts`: 250 lines after the change (limit 250); `writeFresh` 26 lines (limit 40); nesting depth unchanged (max 3); no nested ternary.
- `riskDocument.copy.test.ts`: at most 250 lines; each test body at most 40 lines; helpers for the folder, the draws and the seams are shared at the top of the file.

## Feature Inventory Touches

- FX972 (MODIFIED) - test `src/test/shared/risk-store/riskDocument.copy.test.ts` - a dangling link at the drawn backup name leaves its target uncreated and the copy lands at the next draw.

## Definition of Done

### Deliverable: no backup create through a planted link

- **D1**: The corrupt-register copy is only ever created at a name where no entry existed when it was checked; a dangling or live symlink, directory junction, hard link or folder at a drawn name is skipped and its target is never created or written.
- **D2**: `writeFresh` in `FailSafe/extension/src/shared/risk-store/riskDocument.ts` calls `exists(full)` before `fs.openSync(full, CREATE_FLAGS, 0o600)` and returns false when it is true; the file is at most 250 lines; no exported signature changes.
- **D3**: META_LEDGER PLAN, GATE and IMPLEMENT entries chained from #1296; FEATURE_INDEX FX972 and CHANGELOG updated; GOVERNANCE_INDEX Last Reviewed refreshed; no workflow, version or tag change.
- **D4**: on this Windows host with symlink privilege: T19 (b) and U1 to U7 pass after Phase 2. At `0debfad1`, U1, U3, U4, U7 and T19 (b) were observed failing and U2, U5 and U6 passing (implementation evidence keeps both runs); `npm run test:node` passes. On a host without symlink privilege U1, U2, U3, U5 and T19 (b) skip, U4, U6 and U7 run, and the evidence says so.

## CI Commands

Run in `FailSafe/extension`:

- `npm run build:package` - compile, bundle and voice pack (the bundle tests in `test:node` read `dist/`)
- `npx eslint src/shared/risk-store src/test/shared/risk-store --ext ts` - lint of the touched folders
- `npx mocha --ui tdd --exit --file out/test/shared/risk-store/riskDocument.copy.test.js` - U1 to U6
- `npx mocha --ui tdd --exit --file out/test/shared/risk-store/RiskStore.test.js` - T19 (a) to (d) and the rest of the risk store
- `npm run test:runner-coverage` - the new test file is claimed by a runner
- `npm run test:node` - the node suites the commit guard expects
