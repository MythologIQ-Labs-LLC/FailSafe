# #528 B224 local history redaction (pre-publication)

Date: 2026-12-22. Branch `fix/528-b224-stale-lock-recovery`, never pushed.

- **Step 1 (owner authorization 13, with authorization 12):** redacted personal paths
  in the six unhashed `impl/` logs, made a backup ref and scanned the history. Under
  authorization 12, hashed evidence, ledger integrity and public history were kept, and
  T19 (b) stayed open. The result was commit `f5a3404a`, kept in the backups below.
- **Step 2 (owner authorization 14, option 2):** the four #528 GATE TRIBUNAL audits were
  re-run by fresh independent AI Judges, with host paths sanitized before hashing.
  Ledger #1154-#1161 was re-chained, the gates and the intent lock were regenerated, and
  the implementation record was re-attested. Authorization 14 is cited as
  `<TEMP>/.../OWNER-AUTHORIZATION-14.md`, sha256
  `4461ee2ed09fb973f8e68d425cc74b766a206e57af3e8dcf97042a3a09470dde`.

Placeholders in this file and in the logs:

| Placeholder | Meaning |
| --- | --- |
| `<HOME>` | the operator's user profile directory |
| `<TEMP>` | `<HOME>\AppData\Local\Temp` |
| `<WT>` | this lane's worktree directory |
| `<USER>` | the operator's Windows account name |

## 1. Backup refs (local only; never push them)

| Ref | Points at | Keeps reachable |
| --- | --- | --- |
| `refs/backup/528-pre-redaction` | `0d96f85cf6a4b7d80c826e52ec424c9cbf2654bb` | The original unredacted chain (`3f62cb29`, `21be2e05`, `a538ff8a`, `0d96f85c`) |
| `refs/backup/528-pre-option2` | `f5a3404a28bb8796db61994718126232b9a7c590` | The step-1 chain, including the four original audit commits and their reports |

## 2. Commit map (step 1 history to option-2 history)

The base is protected main `d06c666b`. Each new commit has the same parent position as
the old one.

| Old | New | How it was built |
| --- | --- | --- |
| `0255714dfdc75fff72a2313bc899f9f96bcc9702` plan iter 1, #1153 | `0255714dfdc75fff72a2313bc899f9f96bcc9702` | Unchanged; nothing before it changed |
| `dd85e468410b85fd18169cdde9364ef5fd6ee9ef` audit iter 1, #1154 | `91c5f52c13cb2f1398d18d6ba8f251e3022c8f9b` | Audit re-run by a fresh Judge |
| `4ac9274bb97338c9a670c3af7f38f6b924421b45` plan iter 2, #1155 | `9a24608a878519da511dfd99af95cf3be8ba59ea` | Replayed; see below |
| `9723334c8472b4daab285f1a73e3b6eebf8e5560` audit iter 2, #1156 | `7b04babed9dcd07dd32b3de216599448b714cfc7` | Audit re-run by a fresh Judge |
| `77839800220b92ff7c0bd1658aacef1042abbbab` plan iter 3, #1157 | `4ed11f2e6054dc060a1cbf79f5cb77c5df7fe005` | Replayed; see below |
| `a39d409d8d864c5bc22709bfad2e2fe0ec27cd3b` audit iter 3, #1158 | `4b08bca624f11770716ae4aa797f7197830c83b8` | Audit re-run by a fresh Judge |
| `b399de9d303e3f25d057da7c2c89cb2165e4e4de` plan iter 4, #1159 | `20510ae1f7bbfbd1e870f925d1dba303c3f00695` | Replayed; see below |
| `949755a909c4c403f413e71fef8036b027ebb1a4` audit iter 4, #1160 | `ac588290d3e4e5075023101957161acf3afb0b5d` | Audit re-run by a fresh Judge |
| `b71e7f9f6720a79b632350bfd5ae3da0b7a00c08` Phase 1 red | `6e5cdae9bfa912061d508ba88375f72d67e74ec8` | All four touched files byte-identical; message, author and author date kept |
| `06a189514af7e69b69b9852911101a6b286cbb60` fix | `002957a386643b1ff704f33166f05cecca80125d` | All seven touched files byte-identical; message, author and author date kept |
| `547f5f70aa845f50fd424698359b8218f510c447` implement, #1161 | `635afc11845e9f1be4d8bcaed8f50e3720bf86ac` | Re-attested (section 5) |
| `f5a3404a28bb8796db61994718126232b9a7c590` this file | the commit that adds this version | Rewritten for option 2 |

How each plan replay was built:

- The plan, the probe files and the entry spec are byte-identical; each blob id was checked.
- The plan gate (`plan-iterN.json` and `plan.json`) was regenerated with the original
  `plan-gate.py`, because it records `source_revision`, the preceding audit commit.
  Compared with the original payload, only `ts`, `ai_provenance.ts` and
  `source_revision` changed.
- In the ledger entry, only the Previous and Chain hashes changed. The entry's Timestamp
  is the original one.
- In the GOVERNANCE_INDEX line, only the short chain hash changed.

The `FailSafe/` tree at `002957a3` equals the tree at `06a18951` (tree
`22b3954ca129b347b710f4f2f1380a4df1fc6a86`). No product source or test byte changed.

## 3. Regenerated audit reports and verdicts

Each re-run Judge wrote its own verdict and findings before it read the original
report. Each new report then gained a section "Comparison with original iteration-N
audit (<old sha>)". That section was written last and keeps the original's findings.
`human_oversight: override` under owner authorization 11 (sha256
`df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`), as in the originals.

| Iteration | Original report sha256 (in the backup) | Re-run report sha256 | Original verdict | Re-run verdict | Ledger chain (old to new) | Shadow Genome |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `a35894c721a9040369af3d3ddad528885e15d371ad78de32f0c807a3511d6c05` | `bfac0641e98f29a47d392ed11fe0e256edee74f6518ab67958865ca6ed7ef2c5` | VETO, L2 | VETO, L2 | #1154 `3e4cae8f` to `24843a09` | #421 |
| 2 | `f7b58ab04de2e83cc90328f7c798052d81c6fe6fcafbad0ae634b52c003c4ffb` | `8cf5e26b974c8b7d664a9062aaab0b577c4f517e95f074fe8594276d8e2ecf08` | VETO, L2 | VETO, L2 | #1156 `1065f277` to `f0af9bd7` | #422 |
| 3 | `0ae3ed7be2be81ba7f671ca75bd5e2a2b7aedc75ef1ff5e3a02586786c58b7dc` | `447b207d763d2acf6f32a8753754a180fc08b33b21a355705a78ea3d5e4772c3` | VETO, L2 | VETO, L2 | #1158 `a14e0511` to `146bea6d` | #423 |
| 4 | `5c4bbdda5e62c7279fdfb98ac5c308993d6b62633bdfde0640d27a7b82ef033f` | `baa047a42f451185abfb1842fbf7a8c94cd00e70999590591847041234aaeffd` | PASS, L2 | PASS, L2 | #1160 `2e7584e4` to `28dad05a` | none |

All four verdicts and risk grades match the originals. Each report path also holds a
copy at `.agent/staging/AUDIT_REPORT.md` in its own commit.

Plan chain (old to new):

| Entry | Old chain | New chain |
| --- | --- | --- |
| #1155 | `5bfe888c` | `8b067886` |
| #1157 | `61f15692` | `53a8bce2` |
| #1159 | `d881e075` | `3ad5dd0e` |
| #1161 | `48c532c1` | `34d80407` |

Full new chain hashes:

| Entry | Chain hash |
| --- | --- |
| #1154 | `24843a09f1d807ee2ff0f31c6e5f058a5d67559ccccc6cfd087df2e7880c12b5` |
| #1155 | `8b0678861a70e8b0a4de59f8e56c9a0ec3d88b70c1b2ba2b53364a910a1d81c9` |
| #1156 | `f0af9bd7e51e636ebcac5e3f2879a797dc3f1150afe4f903ece05e4d70ccdbec` |
| #1157 | `53a8bce2d4f78b540545e451e79f861375072ff1c032bc673e2b42d2910bfc7a` |
| #1158 | `146bea6df49aeae89dd316ca0926bbdea6a981ee86447e0e885698d3854cf2bc` |
| #1159 | `3ad5dd0ee9be35d746f2a9d181f0bca72f320a19496657ac5a80cb092334c5d9` |
| #1160 | `28dad05acbafdce8e83fd61a2df0423931321e91f8916e975dc86c52a473d704` |
| #1161 | `34d8040791ef0e0913726b12bf721ec023822225afc1af0dd42dbff2817864f5` |

## 4. Finding numbers: original versus re-run

The plans are byte-identical, so plan iterations 2, 3 and 4 still cite the original
audits' ground numbers. Those numbers also appear in the replayed ledger bodies (#1155,
#1157, #1159), in the GOVERNANCE_INDEX lines and in the commit messages. Wherever these
records say V1-V6, V7-V9 or V10/V11, they mean the original numbering. The re-run
reports number their own findings from V1. Each original ground is kept in the
comparison section of the matching re-run report.

### Iteration 1 (original `dd85e468`, re-run `91c5f52c`)

| Original ground | Re-run | Note |
| --- | --- | --- |
| V1: the LD7 release guard (`stillOurs` after unlink) | V1 | |
| V1, second half: D4 lists M1-M4, but the plan relies on M5 | V4 | |
| V2, part: non-ENOENT error mapping in `reapStale` and LD7 | V3 (part) | |
| V2, main: Windows `rmdir` ENOTEMPTY after unlink while a handle is open | comparison section only | The re-run did not probe open-handle semantics |
| V3: `reapStale` link and junction handling | comparison section only | |
| V4: Q2 mixed-version claim; D1 not scoped | comparison section only | |
| V5: the margin shrinks by the claim latency | comparison section only | |
| V6: no two-process coverage of an empty stale directory; M1 is killed by LOCK_BLOCKED | comparison section only | |
| Non-ground: refresh timer `onCompromised` and OpenHands `await` | V2 | Rated a violation in the re-run |
| none | V5: the LD9 "every touched file at most 250 lines" claim fails for `RiskStore.test.ts` (608 lines) | Re-run only |

### Iteration 2 (original `9723334c`, re-run `7b04babe`)

| Original ground | Re-run | Note |
| --- | --- | --- |
| V7: identity without mtime cannot tell a directory re-created within one tick | comparison section only | The re-run did not probe birthtime collisions |
| V8: claim-side `lstat`/`openSync` link gap not accepted | comparison section only | |
| V9: `freshRemoved` is vacuous in assertion 4 | comparison section only | |
| Observations: title scope; red cell may fail assertion 4 | comparison section only | |
| M8 recorded as killed by U14 | V1 (the re-run's only ground) | M8's named kill cannot occur: `readIdentity` refuses links, and U14 fails only on its return code |

### Iteration 3 (original `a39d409d`, re-run `4b08bca6`)

| Original ground | Re-run | Note |
| --- | --- | --- |
| V10, part: M8 survives U14 | V1 | The re-run also ties it to the on-record #1156 V1 |
| V10, part: M12 is an equivalent mutant | V2 | |
| V11.1: a marker stranded in a tombstone | comparison section only | |
| V11.2: LD11 omits the fallback `rmdir` | comparison section only | |

### Iteration 4 (original `949755a9`, re-run `ac588290`)

Both are PASS with no violations.

- **Observations both reports make:**
  - the "Guard layers" table title is wrong;
  - the U9 "both markers" wording is wrong.
- **Observations only in the original:** POSIX statements lack an "inference" label;
  the stall residual also covers the release slot.
- **Observations only in the re-run:**
  - the resolution map uses the original #1158 numbering and does not name the
    on-record grounds;
  - the LD9 line-150 wording;
  - a no-marker claim failure leaves a future-dated empty directory;
  - `gateTimeouts` is non-empty in green rounds.

`IMPLEMENTATION.md` has a section headed "Audit observations (#1160)". It still lists the
original iteration-4 observations and was not changed (see section 5).

## 5. Implementation record re-attested (`635afc11`)

The commit holds the same 33 paths as `547f5f70`. Seventeen are byte-identical:

- `qual/*` and `mutants528.py`
- `razor528.cjs`, `model-p10-rerun.json`, `mutation-real-code.json`
- `prepush-validate.txt`, `gate-remainder.txt`
- the plan snapshot
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md`, `docs/FEATURE_INDEX.md`

Sixteen changed.

**Intent lock** (`.qor/intent-lock/2026-12-22T0233-5953d6.*`):

- Recaptured with frozen qor-logic 0.176.1 (`intent_lock capture --session
  2026-12-22T0233-5953d6`).
- HEAD was detached at `ac588290`, the re-run iteration-4 PASS, the same point as the
  original's capture at `949755a9`.
- Values:
  - `plan_hash` `c3d0c688...` (unchanged)
  - `audit_hash` `baa047a4...`
  - `head_commit` `ac588290d3e4e5075023101957161acf3afb0b5d`
  - `captured_ts` `2026-12-22T19:04:44.679829Z`
- The `.audit.snapshot` is byte-identical to the re-run iteration-4 report. The JSON file
  has sha256 `5690bb9bb85da019adc08a873a109028e6b45d5ce4e553172d5d61707f1a2952`.
- `intent_lock verify` at `635afc11`: `VERIFIED`.
- The capture's wall-clock time is later than the red and fix replays. Its tree and HEAD
  were those of `ac588290`.

**Implement gate** (`implement-iter1.json`, with the identical singleton
`implement.json`):

- Regenerated with `ai_provenance.build_manifest("implement",
  human_oversight=ABSENT)`, `QOR_SKILL_ACTIVE=implement`, `QOR_MODEL_FAMILY=claude`.
- The key order and every other value equal `547f5f70`. Changed values:

| Field | Old | New |
| --- | --- | --- |
| `ts`, `ai_provenance.ts` | `05:41:24Z` | `19:24:40Z` |
| `commits` | `b71e7f9f`, `06a18951` | `6e5cdae9`, `002957a3` |
| `source_revision` | `06a18951` | `002957a3` |
| `audited_source_revision` | `949755a9` | `ac588290` |
| `report_content_hash` | `9826a478...` | `c55dde9f67cba254fb84748df3631b00a746d4466be6b3701f23e9cdd1d405bf` |
| `test_summary.red`, `.regression` | `b71e7f9f` | `6e5cdae9` |
| `test_summary.full_gate` | run 1 "3 bundleDeps fails" | adds "and the T7 host-load flake, T7 alone 9/9 pass" |

**`IMPLEMENTATION.md`** changed only these values; the rest is byte-identical:

- line 3:
  - #1160 chain `2e7584e4...` to `28dad05a...`
  - report sha256 `5c4bbdda...` to `baa047a4...`
  - audited head `949755a9` to `ac588290`
- line 14 (intent lock): `audit_hash` `5c4bbdda...` to `baa047a4...`, `head_commit`
  `949755a9` to `ac588290`, captured `04:53:43Z` to `19:04:44Z`
- `b71e7f9f` to `6e5cdae9` (3 places) and `06a18951` to `002957a3` (5 places)
- line 112: the test:node run-1 description now matches the regenerated log: 1594 pass,
  4 fail (three bundleDeps-before-bundle failures plus the T7 host-load flake). Run 1
  followed `npm run compile` with `dist/` moved aside; `npm ci` was not repeated.
- line 120: discloses the T7 flake and the first regression run's lockQueue R1
  "inconclusive" under host load.

**Ledger #1161** (spec `entry-1161-spec.json`):

- Timestamp is the new gate's.
- Commits, the "intent lock captured at" sha and the red/fix shas are updated.
- The test:node clause adds the T7 flake.
- Content hash is the new `IMPLEMENTATION.md`; Previous `28dad05a`; Chain `34d80407`.

**GOVERNANCE_INDEX and SYSTEM_STATE:** the original lines, with the red, fix and audited
shas updated.

### Logs

These logs named old commits, so they were re-run at the new commits and then redacted
with `<TEMP>`, `<HOME>` and `<WT>` before committing:

| File (`impl/`) | sha256 at `547f5f70` | sha256 at `635afc11` | Result (original / re-run) |
| --- | --- | --- | --- |
| green-new-tests.txt | `b88c01900a4d4e588c958a997bac9c9a271df0d0fe147ab1c4dc198011deea23` | `b13de5d47aec2815bb98c388f260bbfad019c364bb9b9fef54d1d7073cb208a5` | 30 passing / 30 passing |
| green-regression.txt | `9169a40be2cf318cd7298e2a6bc1e18740d187ee64459682a87929a5eb2416d3` | `2917c8d8d19d279c0972f9a14dce0136cbbd23da51d1f983969e3b4c7338f4e2` | 131 pass, 1 pending, 1 fail (T19 (b)) / same |
| t19b-baseline.txt | `c7a9a655bbe67ae07c168578ab0e6143418633d62e7bb1f1a91f5cd45dd75f9c` | `fd009c66dadbc276dd4e6700e4f86a52183e62242708e7e318ed713b2f543e1e` | 34 passing, 1 failing (T19 (b)) / same, at `6e5cdae9` in a temporary detached worktree |
| razor.txt | `e42890efe0aafce5c2696e57db604e8e21a577665b087d4a98e59016f831f3a6` | `5f85b57ee33033cddffb6944c9de833857da0a54bd8f78c97ea48caa73180217` | Identical measurements; only the timestamp and implemented sha differ |
| test-node.txt | `e65db49f85b7ad43b92db01a150f39438443020aa70f8f127f25ef6e2baf0b74` | `365aebb9e9003146617ea08280b178b61be8ea336bb5bd7ab2dc3c7663aaa6cb` | Run 2 1598/1610 pass, 0 fail / same; run 1 adds the T7 flake, re-run alone 9/9 |

Notes on the re-runs:

- The re-run mocha logs include `[WARN ] [CrossProcessLock]` and `[LockQueue]` logger
  lines that the original logs did not. Pass and fail counts are unchanged.
- The regression set was run twice. The first run also failed lockQueue R1 as
  inconclusive under host load (CPU at 99% from other lanes). The committed log is the
  second run.
- `gate-remainder.txt`, `prepush-validate.txt` and `mutation-real-code.json` name no
  commit. They are the step-1 redacted files, unchanged. test:ui, VSIX packaging,
  prepush-validate and the mutation and qualification runs were not repeated; their
  evidence is unchanged.
- `impl/phase1-red-baseline.txt` is in the Phase 1 red commit, which was replayed
  byte-identical. It still records `HEAD: 949755a9...`, the original audited head at the
  time of the original red run. It was not regenerated, because that commit had to stay
  byte-identical.

### Validation before committing

- `npm run test:node`: 1610 tests, 1598 pass, 0 fail, 12 skipped, exit 0.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean.

## 6. Outgoing-history scan

**Scope:** every object reachable from `HEAD` and not from `origin/main` (`63bbd5cf`). This
covers every blob version in every outgoing commit, intermediate blobs included. Commit
messages and author/committer headers were also scanned.

**Method:** a Python script, run with `python -I` and kept outside the repository. It took
the objects from `git rev-list --objects origin/main..HEAD` and counted, case-insensitively:

- `<USER>` as a whole word;
- `<USER>` as a plain substring;
- `C:/+Users/`, `C:\+Users\+` and `/c/+Users/` (as regular expressions);
- the operator's e-mail address.

A second pass counted the same patterns in the added lines (`^+`) of each outgoing
commit's `git show -p`.

**Result at `635afc11`** (11 outgoing commits, 121 outgoing blobs), before this file was
committed:

| Pattern | Blobs | Commit messages | Author/committer headers |
| --- | --- | --- | --- |
| `<USER>` as a whole word | 0 | 0 | 0 |
| `<USER>` as a substring, outside the e-mail address | 0 | 0 | 0 |
| `C:/+Users/` | 0 | 0 | 0 |
| `/c/+Users/` | 0 | 0 | 0 |
| `C:\+Users\+` | 3 | 0 | 0 |
| e-mail address | 351 | 0 | 22 |

- **`C:\+Users\+`:** the 3 hits are one occurrence in each of three branch versions of
  `docs/SHADOW_GENOME.md`. It is `docs/SHADOW_GENOME.md` line 4678, a third party's
  short path, and the same occurrence is on `origin/main`.
- **E-mail address:** the 351 blob hits are 39 in each of nine branch versions of
  `docs/META_LEDGER.md`. `origin/main` has the same 39. Every substring hit of the
  account name is inside the e-mail address. The 22 header hits are the git author and
  committer address of the 11 commits, as on every commit on `main`.
- **Added lines:** 0 hits for any pattern in every outgoing commit.

The scan is repeated after this file is committed and reported in the lane report. This
file contains placeholders only.

## 7. Ledger and reseal

- No ledger entry records this redaction. The branch ledger ends at #1161.
- At the serialized turn, after #755 merges:
  - merge current `origin/main`;
  - re-chain the #528 entries after main's last entry;
  - regenerate the merge evidence with placeholders applied before committing;
  - write the merge IMPLEMENT record and gate;
  - obtain a fresh independent SESSION SEAL;
  - re-run this scan over `origin/main..HEAD` before any push.

## 8. Open acceptance item

RiskStore T19 (b) is still an explicit, unresolved #528 acceptance item. It fails with
and without this change (`impl/t19b-baseline.txt`, re-run at `6e5cdae9`). It is not
concealed, skipped or disabled.
