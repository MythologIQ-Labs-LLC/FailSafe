"""plan-723 iteration 10, Phase 7: equivalence proof E1-E3 for the staging extraction 87c18f73.

Run from the repository root.
  python razor8-equivalence.py [--rev HEAD]   E1 and E2 against the committed result at --rev (default HEAD)
  python razor8-equivalence.py --self-test    E3: E1 and E2 against eight mutants of the candidate (temporary, in memory)
  python razor8-equivalence.py --print-diff   print the normalized moved-code diff (E2c) and its SHA-256

Reads only Git blobs. E1: result blobs equal the owner-tested candidate. E2a: string/template/regex literal multisets of
the moved code are equal apart from the allow-listed split literals. E2b: ordered git argv arrays and ordered refusal
warnings are equal. E2c: the normalized moved-code diff equals the pinned SHA-256 byte for byte. Conditions without
their own literal are covered by E1 only.
"""
import collections
import difflib
import hashlib
import re
import subprocess
import sys

PRE = "d494940f79fac5eb16d30bb0a44d093a6d0de4e0"        # governedCommit.ts at 87c18f73^ and at ff607167
POST_GC = "32c8deaf0fcc1d24189a7c5cae235754dcfc02e1"    # candidate governedCommit.ts
POST_ST = "bf62daf54ab7d7798d37fe9299cde72dc80ed332"    # candidate governedCommitStaging.ts
GC = "FailSafe/extension/src/extension/governedCommit.ts"
ST = "FailSafe/extension/src/extension/governedCommitStaging.ts"
ALLOWED_EXTRA = collections.Counter({"'./governedCommit'": 1, "'./governedCommitSelection'": 1,
                                     "'./governedCommitStaging'": 1, "'step'": 4})
DIFF_SHA256 = "ef2edcef70495a48fea24d2ef414a606d576b5e986528fb2982dc6cb0fe6819c"
LIT = re.compile(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"|`(?:[^`\\]|\\.)*`|(?<![\w)\]])/(?:[^/\\\n]|\\.)+/[a-z]*")
ARGV = re.compile(r"git\(\s*(\[[^\]]*\])", re.S)
WARN = re.compile(r"warning:\s*('(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)")


def blob(ref: str) -> str:
    return subprocess.check_output(["git", "cat-file", "blob", ref]).decode("utf-8").replace("\r\n", "\n")


def code_lines(lines):
    out = []
    for line in lines:
        s = line.strip()
        if s and not s.startswith(("//", "*", "/*")):
            out.append(re.sub(r"\s+", " ", s))
    return out


def moved(pre: str, gc: str, st: str):
    a, b = pre.split("\n"), gc.split("\n")
    removed, added = [], []
    for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op in ("replace", "delete"):
            removed += a[a1:a2]
        if op in ("replace", "insert"):
            added += b[b1:b2]
    return code_lines(removed), code_lines(added + st.split("\n"))


def e2(pre: str, gc: str, st: str) -> list:
    removed, added = moved(pre, gc, st)
    problems = []
    r = collections.Counter(m for l in removed for m in LIT.findall(l))
    a = collections.Counter(m for l in added for m in LIT.findall(l))
    if r - a:
        problems.append("E2a literals removed and not re-added: %r" % dict(r - a))
    if (a - r) != ALLOWED_EXTRA:
        problems.append("E2a extra literals differ from the allow-list: %r" % dict(a - r))
    seq = lambda rx, lines: [re.sub(r"\s+", " ", m) for m in rx.findall("\n".join(lines))]
    if seq(ARGV, removed) != seq(ARGV, added):
        problems.append("E2b git argv sequence differs")
    if seq(WARN, removed) != seq(WARN, added):
        problems.append("E2b refusal warning sequence differs")
    if DIFF_SHA256 != hashlib.sha256(normalized_diff(pre, gc, st).encode("utf-8")).hexdigest():
        problems.append("E2c normalized moved-code diff differs from the pinned SHA-256")
    return problems


def normalized_diff(pre: str, gc: str, st: str) -> str:
    removed, added = moved(pre, gc, st)
    return "\n".join(difflib.unified_diff(removed, added, "removed-from-governedCommit.ts", "added-in-split", n=0, lineterm="")) + "\n"


def e1(gc_blob: str, st_blob: str) -> list:
    out = []
    if gc_blob != POST_GC:
        out.append("E1 governedCommit.ts blob %s != %s" % (gc_blob, POST_GC))
    if st_blob != POST_ST:
        out.append("E1 governedCommitStaging.ts blob %s != %s" % (st_blob, POST_ST))
    return out


def hash_text(text: str) -> str:
    return subprocess.run(["git", "hash-object", "--stdin"], input=text.encode("utf-8"), capture_output=True, check=True).stdout.decode().strip()


MUTANTS = {
    "A verifyManifest call removed": ("  const manifestFailure = await verifyManifest(git, cwd, req, selection.literalPaths);\n  return manifestFailure ?? scope;", "  return scope;"),
    "D raw re-hash removed": ("    const rawAgain = await git(['hash-object', '--no-filters', '--', file.path], cwd);\n    if (rawAgain.code !== 0 || rawAgain.stdout.trim() !== file.blob) {\n      return { step: 'noop', branch: req.branch,\n        warning: 'approved file contents changed during staging verification; no commit, push or PR attempted (inspect index)' };\n    }\n", ""),
    "H --ignore-submodules=none dropped": ("const initialIndex = await git(['diff', '--cached', '--quiet', '--exit-code', '--ignore-submodules=none', '--'], cwd);",
                                          "const initialIndex = await git(['diff', '--cached', '--quiet', '--exit-code', '--'], cwd);"),
    "I refusal reworded": ("'pre-existing staged changes require manual review;", "'pre-existing staged changes need manual review;"),
    "J manifest set check removed": ("  if (approved.size !== approvedFiles.length ||\n    [...actual].some(([path]) => !approved.has(path))) {\n    return { step: 'noop', branch: req.branch,\n      warning: 'staged file set differs from approved manifest; no commit, push or PR attempted (inspect index)' };\n  }\n", ""),
    "J2 manifest size comparison removed": ("approved.size !== approvedFiles.length ||\n    ", ""),
    "K staged-mode check removed": ("  if ((file.mode !== '100644' && file.mode !== '100755') || stagedEntry.mode !== file.mode) {\n    return { step: 'noop', branch: req.branch,\n      warning: 'staged executable mode differs from approved file; no commit, push or PR attempted (inspect index)' };\n  }\n", ""),
    "K2 staged-mode comparison removed": ("|| stagedEntry.mode !== file.mode)", ")"),
}


def main() -> int:
    pre, gc, st = blob(PRE), blob(POST_GC), blob(POST_ST)
    if "--print-diff" in sys.argv:
        d = normalized_diff(pre, gc, st)
        sys.stdout.write(d)
        print("SHA-256", hashlib.sha256(d.encode("utf-8")).hexdigest())
        return 0
    if "--self-test" in sys.argv:
        bad = 0
        for name, (old, new) in MUTANTS.items():
            assert st.count(old) == 1, name
            mst = st.replace(old, new)
            p1, p2 = e1(POST_GC, hash_text(mst)), e2(pre, gc, mst)
            print("%-40s E1 %s  E2 %s" % (name, "FAIL" if p1 else "pass", "FAIL (%s)" % "; ".join(x.split(" ")[0] for x in p2) if p2 else "pass"))
            bad += not p1
        print("E3: E1 detects %d/%d mutants" % (len(MUTANTS) - bad, len(MUTANTS)))
        return 1 if bad else 0
    rev = sys.argv[sys.argv.index("--rev") + 1] if "--rev" in sys.argv else "HEAD"
    def rb(p):
        r = subprocess.run(["git", "rev-parse", "--verify", "-q", "%s:%s" % (rev, p)], capture_output=True, text=True)
        return r.stdout.strip() or "(absent)"
    if "(absent)" in (rb(GC), rb(ST)):
        print("E1 not applicable: %s or %s absent at %s (the split is not yet committed)" % (GC, ST, rev))
        return 1
    problems = e1(rb(GC), rb(ST)) + e2(pre, blob(rb(GC)), blob(rb(ST)))
    print("\n".join(problems) if problems else "E1, E2a, E2b, E2c: pass at %s" % rev)
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main())
