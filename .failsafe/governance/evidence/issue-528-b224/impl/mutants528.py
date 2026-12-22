# #528 B224 implement evidence (not product code): real-code mutation kills M1-M17.
# For each mutant: apply exactly one textual edit set to the committed source (each old string must
# occur exactly once), `npx tsc -p ./`, run every named test alone with mocha (--exit), record
# whether it failed and its first error line, then restore the file with `git checkout --` and
# check `git diff --quiet` on the source tree. Usage (repository root):
#   python .failsafe/governance/evidence/issue-528-b224/impl/mutants528.py [M1 M2 ...]
import json, os, re, subprocess, sys

ROOT = os.getcwd()
EXT = os.path.join(ROOT, "FailSafe", "extension")
OWN = "src/shared/fileLock/lockOwnership.ts"
REAP = "src/shared/fileLock/staleLockReap.ts"
CPL = "src/shared/fileLock/crossProcessLock.ts"
STALE = "out/test/shared/risk-store/RiskStore.staleRecovery.test.js"
OWNT = "out/test/shared/fileLock/lockOwnership.test.js"
RELT = "out/test/shared/fileLock/lockRelease.test.js"
REAPT = "out/test/shared/fileLock/staleLockReap.test.js"
RST = "out/test/shared/risk-store/RiskStore.test.js"

SOLE = "const sole = names !== null && names.length === 1 && names[0] === marker;"
SOLE_M = "const sole = names !== null && names.includes(marker);"
GUARD = "if (!(budgetLeft() && isOwned(claim))) {"
RECHECK_LOOP = "    const refused = recheck(lockDir);\n    if (refused) return refused;\n    const unlinked"
RECHECK_RMDIR = "  const refused = recheck(lockDir);\n  if (refused) return refused;\n  const removed"

T = {
    "phase1 empty-fresh": (STALE, r"never loses an acknowledged update \(empty-fresh\)"),
    "phase1 marked": (STALE, r"never loses an acknowledged update \(marked\)"),
    "U2": (OWNT, r"U2 with another marker"),
    "U3 (i)": (OWNT, r"U3 \(i\) "),
    "U3 (ii)": (OWNT, r"U3 \(ii\) "),
    "U5": (REAPT, r"U5 a stale marker"),
    "U8": (OWNT, r"U8 owned after"),
    "U9 budget": (RELT, r"U9 refused \(budget\)"),
    "U10": (RELT, r"U10 a claim"),
    "U12": (OWNT, r"U12 V5"),
    "U13 (iii)": (RELT, r"U13 \(iii\)"),
    "U13 (vi)": (RELT, r"U13 \(vi\)"),
    "U14 (i)": (REAPT, r"U14 \(i\) "),
    "U14 (ii)": (REAPT, r"U14 \(ii\) "),
    "U15": (REAPT, r"U15 V2"),
    "U16 (b)": (REAPT, r"U16 \(b\)"),
    "U16 (c)": (REAPT, r"U16 \(c\)"),
    "T21 (e)(ii)": (RST, r"guarded lock removal \(ii\)"),
    "T21 (e)(iii)": (RST, r"guarded lock removal \(iii\)"),
}

MUTANTS = {
    "M1": ("refuseRemoval and the sole-entry check removed together",
           [(CPL, "fs: { ...fs, rmdirSync: refuseRemoval },", "fs,"), (OWN, SOLE, SOLE_M)],
           ["phase1 empty-fresh", "phase1 marked"]),
    "M2": ("LD4 step 4 sole-entry check accepts a second marker", [(OWN, SOLE, SOLE_M)], ["U2", "phase1 empty-fresh"]),
    "M3": ("LD5 step 3 marker age ignored",
           [(REAP, '    if (!isOld(marker.value.mtimeMs, staleMs)) return "ELOCKED";\n', "")], ["U5"]),
    "M4": ("LD6 marker check removed from isOwned",
           [(OWN, "return fs.lstatSync(path.join(claim.lockDir, claim.marker)).isFile();", "return true;")],
           ["U8", "T21 (e)(ii)"]),
    "M5": ("clearLibraryState after lockSync removed (LD12)",
           [(CPL, "  clearLibraryState(file, opts.label);\n  return claimOwnership", "  return claimOwnership")], ["U10"]),
    "M6": ("LD7 guard only in slot 1", [(OWN, GUARD, "if (slot === 1 && !(budgetLeft() && isOwned(claim))) {")],
           ["T21 (e)(ii)", "T21 (e)(iii)"]),
    "M7": ("LD10 origin read after the claim instead of before the marker",
           [(OWN, "  const origin = now();\n  if (!isRealDir(lockDir)) return null;", "  if (!isRealDir(lockDir)) return null;"),
            (OWN, "return { lockDir, marker, origin };", "return { lockDir, marker, origin: now() };")], ["U12"]),
    "M8": ("LD5 step 1 uses statSync (re-checks stay)",
           [(REAP, "const dir = step(() => fs.lstatSync(lockDir));", "const dir = step(() => fs.statSync(lockDir));")],
           ["U14 (i)", "U14 (ii)"]),
    "M9": ("LD7 fallback rmdir retried",
           [(OWN, "    fs.rmdirSync(claim.lockDir);\n  } catch (error) {\n    const code = errorCode(error);\n    if (code !== \"ENOENT\")",
             "    for (let i = 1; ; i++) { try { fs.rmdirSync(claim.lockDir); break; } catch (e) { if (i >= RELEASE_ATTEMPTS) throw e; } }\n  } catch (error) {\n    const code = errorCode(error);\n    if (code !== \"ENOENT\")")],
           ["U13 (iii)"]),
    "M10": ("LD5 error mapping removed (fs errors escape)",
            [(REAP, "    return { code: errorCode(error) };", "    throw error;")], ["U15"]),
    "M11": ("LD5 step 4 re-check before the unlinks removed", [(REAP, RECHECK_LOOP, "    const unlinked")], ["U16 (b)"]),
    "M12": ("LD7 a failed guard leads into the fallback",
            [(OWN, "      logger.warn(`Left ${claim.lockDir} in place: it may now belong to another process`);\n      return;",
              "      fallbackRemove(claim);\n      return;")],
            ["T21 (e)(iii)", "U9 budget", "T21 (e)(ii)"]),
    "M13": ("LD7 fallback slot unguarded", [(OWN, GUARD, "if (slot <= RELEASE_ATTEMPTS && !(budgetLeft() && isOwned(claim))) {")],
            ["U13 (vi)"]),
    "M14": ("LD4 step 2 real-directory check removed",
            [(OWN, "  const origin = now();\n  if (!isRealDir(lockDir)) return null;\n", "  const origin = now();\n")], ["U3 (i)"]),
    "M15": ("LD4 step 5 re-check removed", [(OWN, "if (!sole || !isRealDir(lockDir)) {", "if (!sole) {")], ["U3 (ii)"]),
    "M16": ("LD6 real-directory part of isOwned removed",
            [(OWN, "    if (!isRealDir(claim.lockDir)) return false;\n    return fs.lstatSync", "    return fs.lstatSync")], ["U8"]),
    "M17": ("LD5 step 5 re-check before the rmdir removed", [(REAP, RECHECK_RMDIR, "  const removed")], ["U16 (c)"]),
}


def run(cmd, timeout=900):
    p = subprocess.run(cmd, cwd=EXT, shell=True, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)
    return p.returncode, p.stdout + p.stderr


def apply(edits):
    originals = {}
    for rel, old, new in edits:
        path = os.path.join(EXT, rel)
        text = originals.get(rel)
        if text is None:
            with open(path, encoding="utf-8", newline="") as f:
                text = f.read()
            originals[rel] = text
        cur = open(path, encoding="utf-8", newline="").read()
        old_n = old.replace("\n", "\r\n") if "\r\n" in cur else old
        new_n = new.replace("\n", "\r\n") if "\r\n" in cur else new
        if cur.count(old_n) != 1:
            raise SystemExit(f"apply failure: {rel}: {old[:60]!r} occurs {cur.count(old_n)} times")
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(cur.replace(old_n, new_n))
    return list(originals)


def first_error(out):
    """The first error line and its detail lines (actual !== expected, the diff), up to the stack."""
    lines = [l.strip() for l in out.splitlines()]
    for i, s in enumerate(lines):
        if re.match(r"^(AssertionError|Error|TypeError)\b", s) or "ERR_ASSERTION" in s:
            detail = [s[:300]]
            for nxt in lines[i + 1:i + 12]:
                if nxt.startswith("at "):
                    break
                if nxt:
                    detail.append(nxt[:200])
            return " | ".join(detail)
    return ""


def kill(name):
    desc, edits, tests = MUTANTS[name]
    files = apply(edits)
    row = {"mutant": name, "layer": desc, "tests": []}
    try:
        rc, out = run("npx tsc -p ./")
        row["tsc_rc"] = rc
        for t in tests:
            spec, grep = T[t]
            rc, out = run(f'npx mocha --ui tdd --exit --timeout 90000 {spec} --grep "{grep}"')
            passing = re.search(r"(\d+) passing", out)
            failing = re.search(r"(\d+) failing", out)
            row["tests"].append({"test": t, "mocha_rc": rc, "passing": int(passing.group(1)) if passing else 0,
                                 "failing": int(failing.group(1)) if failing else 0, "error": first_error(out),
                                 "killed": bool(failing) and int(failing.group(1)) >= 1})
    finally:
        for rel in files:
            subprocess.run(["git", "checkout", "--", rel], cwd=EXT, check=True)
        clean = subprocess.run(["git", "diff", "--quiet", "--", "src"], cwd=EXT).returncode == 0
        row["restored_clean"] = clean
        if not clean:
            raise SystemExit(f"{name}: source tree not clean after restore")
    return row


if __name__ == "__main__":
    names = sys.argv[1:] or list(MUTANTS)
    rows = [kill(n) for n in names]
    rc, _ = run("npx tsc -p ./")
    print(json.dumps({"rows": rows, "final_tsc_rc": rc}, indent=1))
