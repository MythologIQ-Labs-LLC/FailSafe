"""#699 Phase 2: the source-binding guard of the non-release SSDF emitter.

Every case runs the real emitter against a disposable repository unless stated;
every refusal is exit 2 with empty stdout. Run (LD16, fresh empty cache prefix per run):
    python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v
"""
from __future__ import annotations

import contextlib
import importlib.util
import io
import marshal
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import test_ssdf_governance_emit as P  # noqa: E402

E, git, cli, write_files = P.E, P.git, P.cli, P.write_files
DOCS = ("docs/META_LEDGER.md", "docs/SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME.md",
        "docs/PROCESS_SHADOW_GENOME_UPSTREAM.md", "docs/SYSTEM_STATE.md", "docs/GOVERNANCE_INDEX.md",
        "docs/FEATURE_INDEX.md")
SCRIPT = {"qor/scripts/x.py": "x\n"}
LINE = "**SSDF Practices**: PS.2.1, PW.5.1\n"
NEW_TOOL = "qor/scripts/new_tool.py"


class SourceBindingTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)

    def repo(self, files: dict[str, str] | None = None, base: dict[str, str] | None = None,
             name: str = "r") -> Path:
        return P.make_repo(self.tmp / name, SCRIPT if files is None else files, base)

    def emits(self, result, line: str = LINE) -> None:
        self.assertEqual((result.returncode, result.stdout), (0, line), result.stderr)

    def refused(self, result, names: str | None = None) -> None:
        self.assertEqual((result.returncode, result.stdout), (2, ""), result.stderr)
        if names is not None:
            self.assertIn(names, result.stderr)

    def test_head_pin(self) -> None:
        repo = self.repo()
        head, base = (git(repo, "rev-parse", ref).strip() for ref in ("HEAD", "origin/main"))
        self.emits(cli(repo, "governance"))
        for value in (base, "HEAD", head[:7], head.upper(), "--output=x", None):
            with self.subTest(expect_head=value):
                self.refused(cli(repo, "governance", expect_head=value))
        self.assertFalse((repo / "x").exists() or Path("x").exists())
        write_files(repo, {"notes/b.md": "b\n"})
        git(repo, "add", "-A")
        git(repo, "commit", "-q", "-m", "next")
        self.refused(cli(repo, "governance", expect_head=head))

    def test_base_pin(self) -> None:
        repo = self.repo()
        head, old = (git(repo, "rev-parse", ref).strip() for ref in ("HEAD", "origin/main"))
        self.emits(cli(repo, "governance"))
        for value in (head, "origin/main"):
            with self.subTest(expect_base=value):
                self.refused(cli(repo, "governance", expect_base=value))
        moved = git(repo, "commit-tree", f"{old}^{{tree}}", "-p", old, "-m", "moved").strip()
        git(repo, "update-ref", "refs/remotes/origin/main", moved)
        self.refused(cli(repo, "governance", expect_base=old))

    def test_plan_pin(self) -> None:
        dotted = ".failsafe/governance/plans/plan-..md"
        repo = self.repo(base={"docs/plan-x.md": "plan\n", dotted: "plan\n"})
        self.emits(cli(repo, "governance"))
        for over in ({"expect_plan_sha256": "a" * 64}, {"plan": "docs/plan-x.md"}, {"plan": dotted},
                     {"plan": ".failsafe/governance/plans/plan-absent.md"}):
            with self.subTest(**over):
                self.refused(cli(repo, "governance", **over))
        (repo / P.PLAN).write_text("edited\n", encoding="utf-8")
        self.refused(cli(repo, "governance"), names=P.PLAN)

    def test_modified_tracked_source(self) -> None:
        repo = self.repo({**SCRIPT, "notes/a.md": "a\n"})
        (repo / "notes/a.md").write_text("edited\n", encoding="utf-8")
        self.refused(cli(repo, "governance"), names="notes/a.md")

    def test_untracked_source(self) -> None:
        repo = self.repo()
        write_files(repo, {NEW_TOOL: "n\n"})
        self.refused(cli(repo, "governance"), names=NEW_TOOL)

    def test_staged_source(self) -> None:
        repo = self.repo()
        write_files(repo, {NEW_TOOL: "n\n"})
        git(repo, "add", NEW_TOOL)
        self.refused(cli(repo, "governance"), names=NEW_TOOL)

    def test_staged_rename_out_of_the_admissible_set(self) -> None:
        evidence = ".failsafe/governance/evidence/issue-1/x.md"
        repo = self.repo(base={evidence: "rename me\n" * 8, "tools/y.md": "move me\n" * 8})
        git(repo, "mv", evidence, "tools/x.md")
        self.refused(cli(repo, "governance"), names="tools/x.md")
        # -z records print the destination first, so also rename a source into the admissible set
        git(repo, "reset", "-q", "--hard")
        git(repo, "mv", "tools/y.md", evidence.replace("x.md", "y.md"))
        self.refused(cli(repo, "governance"), names="tools/y.md")

    def test_index_flags(self) -> None:
        cases = (("--skip-worktree", "qor/scripts/t.py", True), ("--assume-unchanged", "notes/a.md", True),
                 ("--skip-worktree", "docs/META_LEDGER.md", False))
        for index, (flag, path, modify) in enumerate(cases):
            with self.subTest(flag=flag, path=path):
                repo = self.repo({**SCRIPT, path: "v\n"}, name=f"r{index}")
                git(repo, "update-index", flag, path)
                if modify:
                    (repo / path).write_text("edited\n", encoding="utf-8")
                self.refused(cli(repo, "governance"), names=path)

    def test_substantiation_lifecycle(self) -> None:
        repo = self.repo(base={doc: "d\n" for doc in DOCS})
        clean = cli(repo, "governance")
        self.emits(clean)
        edits = ("docs/META_LEDGER.md", "docs/PROCESS_SHADOW_GENOME.md", "docs/SYSTEM_STATE.md",
                 "docs/GOVERNANCE_INDEX.md")
        write_files(repo, {doc: "edited\n" for doc in edits})
        write_files(repo, {"docs/FEATURE_INDEX.md": "staged\n"})
        git(repo, "add", "docs/FEATURE_INDEX.md")
        write_files(repo, {".failsafe/governance/evidence/issue-1/SUBSTANTIATE.md": "s\n",
                           f".qor/gates/{P.SESSION}/substantiate.json": "{}\n"})
        before = (git(repo, "rev-parse", "HEAD"), git(repo, "status", "--porcelain", "--untracked-files=all"))
        dirty = cli(repo, "governance")
        self.emits(dirty, clean.stdout)
        self.assertNotIn("RV.1.1", dirty.stdout)
        self.assertEqual((git(repo, "rev-parse", "HEAD"),
                          git(repo, "status", "--porcelain", "--untracked-files=all")), before)

    def test_near_miss_paths_are_refused(self) -> None:
        repo = self.repo(base={".qor/session/current": "s\n"})
        self.emits(cli(repo, "governance"))
        modified = (P.PLAN, ".qor/session/current")
        untracked = (".failsafe/governance/evidence/issue-2/a.md", ".failsafe/governance/evidence/issue-10/a.md",
                     ".failsafe/governance/evidence/a.md", ".qor/gates/2026-01-01T0000-000000/x.json", ".qor/x.py",
                     "docs/META_LEDGER.md.bak", ".failsafe/governance-x/a.md", "docs/other.md",
                     f"src/.qor/gates/{P.SESSION}/x.json")
        for path in modified + untracked:
            with self.subTest(path=path):
                write_files(repo, {path: "near miss\n"})
                self.refused(cli(repo, "governance"), names=path)
                if path in modified:
                    git(repo, "checkout", "--", path)
                else:
                    (repo / path).unlink()

    def test_argument_validation(self) -> None:
        repo = self.repo()
        self.emits(cli(repo, "governance"))
        values = [("evidence_issue", value) for value in ("0", "1/../2", "x", "1234567")]
        values += [("session", value) for value in ("../x", "2026-01-01T0000-ABCDEF", "2026-01-01",
                                                    "\u0662" + P.SESSION[1:])]
        for name, value in values:
            with self.subTest(name=name, value=ascii(value)):
                self.refused(cli(repo, "governance", **{name: value}))

    def test_planted_binding_bytecode_is_never_executed(self) -> None:
        work = self.tmp / "copy"
        work.mkdir()
        for name in ("ssdf_governance_emit.py", "ssdf_source_binding.py"):
            shutil.copy2(P.HERE / name, work / name)
        binding = work / "ssdf_source_binding.py"
        source = binding.read_text(encoding="utf-8")
        marker = "def check_state(pending: list[str], flagged: list[str], prefixes: tuple[str, str]) -> None:\n"
        self.assertIn(marker, source)
        variant = source.replace(marker, marker + "    return None\n", 1)
        stat = binding.stat()
        header = importlib.util.MAGIC_NUMBER + b"\0\0\0\0" + b"".join(
            (value & 0xFFFFFFFF).to_bytes(4, "little") for value in (int(stat.st_mtime), stat.st_size))
        plant = Path(importlib.util.cache_from_source(str(binding)))
        plant.parent.mkdir(parents=True, exist_ok=True)
        plant.write_bytes(header + marshal.dumps(compile(variant, str(binding), "exec")))
        spec = importlib.util.spec_from_file_location("planted_binding_control", binding)
        control = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(control)
        self.assertIsNone(control.check_state([NEW_TOOL], [NEW_TOOL], ("a/", "b/")), "control: plant not effective")
        repo = self.repo()
        write_files(repo, {NEW_TOOL: "n\n"})
        cmd = [sys.executable, *P._xprefix(), str(work / "ssdf_governance_emit.py"), "--change-class", "governance",
               "--repo-root", str(repo)]
        self.refused(subprocess.run(cmd + P.pin_args(repo), capture_output=True, text=True), names=NEW_TOOL)
        (repo / NEW_TOOL).unlink()
        self.emits(subprocess.run(cmd + P.pin_args(repo), capture_output=True, text=True))

    def recorded(self, repo: Path, fail: str | None = None, **pins: str) -> list[tuple[str, ...]]:
        calls, real = [], E._git

        def recorder(root, *args, **kwargs):
            calls.append(args)
            if args[0] == fail:
                return subprocess.CompletedProcess(["git", *args], 128, "", "")
            return real(root, *args, **kwargs)

        argv = ["--change-class", "governance", "--repo-root", str(repo), *P.pin_args(repo, **pins)]
        out = io.StringIO()
        with mock.patch.object(E, "_git", recorder), contextlib.redirect_stdout(out), \
                contextlib.redirect_stderr(io.StringIO()):
            code = E.main(argv)
        self.assertEqual((code, out.getvalue()), (2, ""))
        return calls

    def test_verification_order(self) -> None:
        repo = self.repo()
        wrong = git(repo, "rev-parse", "origin/main").strip()
        self.assertEqual(self.recorded(repo, expect_head=wrong), [("rev-parse", "--verify", "--quiet", "HEAD^{commit}")])
        verbs = {args[0] for args in self.recorded(repo, fail="status")}
        self.assertFalse(verbs & {"ls-files", "cat-file", "diff"}, verbs)
        verbs = {args[0] for args in self.recorded(repo, fail="ls-files")}
        self.assertNotIn("diff", verbs)


if __name__ == "__main__":
    unittest.main()
