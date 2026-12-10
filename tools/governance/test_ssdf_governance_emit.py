"""#699: behaviour of the non-release SSDF emitter against frozen qor-logic 0.176.1.

Needs the installed frozen package. Run (LD16, fresh empty cache prefix per run):
    python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v
"""
from __future__ import annotations

import contextlib
import hashlib
import io
import json
import os
import subprocess
import sys
import tempfile
import types
import unittest
from importlib.metadata import distribution
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
EMITTER = HERE / "ssdf_governance_emit.py"
sys.path.insert(0, str(HERE))
import ssdf_governance_emit as E  # noqa: E402

SEAL_ONLY = "**SSDF Practices**: PS.2.1\n"
DOCTRINE = {"qor/references/doctrine-x.md": "d\n", "tests/test_x.py": "t\n"}
REAL = distribution("qor-logic")
PLAN, SESSION = ".failsafe/governance/plans/plan-fixture.md", "2026-01-01T0000-abcdef"


def _xprefix() -> list[str]:
    return ["-X", f"pycache_prefix={sys.pycache_prefix}"] if sys.pycache_prefix else []


def git(cwd: Path, *args: str) -> str:
    cmd = ["git", "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
           "-c", "commit.gpgsign=false", *args]
    return subprocess.run(cmd, cwd=cwd, check=True, capture_output=True, text=True).stdout


def write_files(root: Path, files: dict[str, str]) -> None:
    for name, text in files.items():
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (root / name).write_text(text, encoding="utf-8")


def make_repo(root: Path, files: dict[str, str], base: dict[str, str] | None = None) -> Path:
    root.mkdir(parents=True)
    git(root, "init", "-q", "-b", "main")
    write_files(root, {"base.txt": "base\n", PLAN: "plan\n", **(base or {})})
    git(root, "add", "-A")
    git(root, "commit", "-q", "-m", "base")
    git(root, "update-ref", "refs/remotes/origin/main", "HEAD")
    git(root, "checkout", "-q", "-b", "work")
    write_files(root, files)
    if files:
        git(root, "add", "-A")
        git(root, "commit", "-q", "-m", "change")
    return root


def pin_args(repo: Path, **over: str | None) -> list[str]:
    live = (repo / ".git").is_dir()
    blob = subprocess.run(["git", "cat-file", "blob", f"HEAD:{PLAN}"], cwd=repo, capture_output=True) if live else None
    values = {"expect-head": git(repo, "rev-parse", "HEAD").strip() if live else "0" * 40,
              "expect-base": git(repo, "rev-parse", "origin/main").strip() if live else "0" * 40,
              "plan": PLAN, "evidence-issue": "1", "session": SESSION,
              "expect-plan-sha256": hashlib.sha256(blob.stdout).hexdigest() if blob and not blob.returncode else "0" * 64}
    values.update({name.replace("_", "-"): value for name, value in over.items()})
    return [f"--{name}={value}" for name, value in values.items() if value is not None]


def cli(repo: Path, cls: str, base: str = "origin/main", pythonpath: Path | None = None, **pins: str | None):
    env = dict(os.environ, **({} if pythonpath is None else {"PYTHONPATH": str(pythonpath)}))
    cmd = [sys.executable, *_xprefix(), str(EMITTER), "--change-class", cls, f"--base-ref={base}",
           "--repo-root", str(repo), *pin_args(repo, **pins)]
    return subprocess.run(cmd, capture_output=True, text=True, env=env)


def native_tags(repo: Path, cls: str) -> set[str]:
    cmd = [sys.executable, "-m", "qor.scripts.ssdf_tagger", "--change-class", cls,
           "--base-ref", "origin/main", "--repo-root", str(repo)]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True, cwd=repo.parent).stdout
    return tags(out)


def tags(line: str) -> set[str]:
    return set(line.strip().split(": ", 1)[1].split(", "))


def shadow_dist(root: Path, version: str = "0.176.1", edit: tuple[str, bytes, bytes] | None = None,
                omit: bool = False) -> Path:
    info = root / "qor_logic-0.176.1.dist-info"
    info.mkdir(parents=True)
    (info / "METADATA").write_text(f"Metadata-Version: 2.1\nName: qor-logic\nVersion: {version}\n", encoding="utf-8")
    for rel in ([] if omit else [E.TAGGER, E.CLASSES]):
        data = Path(REAL.locate_file(rel)).read_bytes()
        if edit and edit[0] == rel:
            assert edit[1] in data
            data = data.replace(edit[1], edit[2], 1)
        (root / rel).parent.mkdir(parents=True, exist_ok=True)
        (root / rel).write_bytes(data)
    return root


class EmitterTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)

    def refused(self, result) -> None:
        self.assertEqual((result.returncode, result.stdout), (2, ""), result.stderr)

    def test_file_matching_no_pattern_yields_only_the_seal_practice(self) -> None:
        result = cli(make_repo(self.tmp / "r", {"notes/a.md": "a\n"}), "governance")
        self.assertEqual((result.returncode, result.stdout), (0, SEAL_ONLY), result.stderr)

    def test_file_derived_practices_appear_and_class_practices_do_not(self) -> None:
        result = cli(make_repo(self.tmp / "r", DOCTRINE), "governance")
        self.assertEqual(result.stdout, "**SSDF Practices**: PO.1.3, PS.2.1, PW.5.1\n", result.stderr)

    def test_parity_with_native_cli_minus_its_class_rules(self) -> None:
        repo = make_repo(self.tmp / "r", DOCTRINE)
        ours = tags(cli(repo, "governance").stdout)
        self.assertEqual(ours, native_tags(repo, "hotfix") - {"RV.2.1"})
        self.assertEqual(ours, native_tags(repo, "feature") - {"PO.1.4", "PW.1.1"})

    def test_release_and_invalid_classes_are_refused(self) -> None:
        repo = make_repo(self.tmp / "r", DOCTRINE)
        for cls in ("hotfix", "feature", "breaking", "bogus", "", "Governance"):
            with self.subTest(cls=cls):
                result = cli(repo, cls)
                self.refused(result)
                names_native = "qor-logic scripts ssdf_tagger" in result.stderr
                self.assertEqual(names_native, cls in ("hotfix", "feature", "breaking"), result.stderr)

    def test_shadow_package_cannot_influence_the_line(self) -> None:
        repo = make_repo(self.tmp / "r", {"notes/a.md": "a\n"})
        scripts = self.tmp / "shadow" / "qor" / "scripts"
        scripts.mkdir(parents=True)
        for pkg in (scripts.parent, scripts):
            (pkg / "__init__.py").write_text("", encoding="utf-8")
        (scripts / "ssdf_tagger.py").write_text(
            "_CLASS_RULES = {}\ndef compute_tags(c, f, **k):\n    return ['PO.1.4']\n"
            "def format_tag_line(t):\n    return 'SHADOW ' + ', '.join(t)\n", encoding="utf-8")
        shadow = self.tmp / "shadow"
        probe = "import qor.scripts.ssdf_tagger as t; print(t.format_tag_line(t.compute_tags('x', [])))"
        control = subprocess.run([sys.executable, "-c", probe], capture_output=True, text=True, cwd=shadow)
        self.assertEqual(control.stdout, "SHADOW PO.1.4\n", "control: the shadow must be importable")
        self.assertEqual(cli(repo, "governance", pythonpath=shadow).stdout, SEAL_ONLY)
        argv = [str(EMITTER), "--change-class", "governance", "--repo-root", str(repo), *pin_args(repo)]
        code = f"import runpy, sys; sys.argv = {argv!r}; runpy.run_path(sys.argv[0], run_name='__main__')"
        in_cwd = subprocess.run([sys.executable, *_xprefix(), "-c", code], capture_output=True, text=True, cwd=shadow)
        self.assertEqual(in_cwd.stdout, SEAL_ONLY, in_cwd.stderr)

    def test_shadow_distribution_is_accepted_only_with_pinned_bytes_and_version(self) -> None:
        repo = make_repo(self.tmp / "r", {"notes/a.md": "a\n"})
        control = cli(repo, "governance", pythonpath=shadow_dist(self.tmp / "ok"))
        self.assertEqual(control.stdout, SEAL_ONLY, "control: the shadow distribution must be the one read")
        cases = {
            "tagger": {"edit": (E.TAGGER, b"PS.2.1", b"PS.2.2")},
            "classes": {"edit": (E.CLASSES, b'"governance"', b'"governancf"')},
            "version": {"version": "0.176.2"},
            "absent": {"omit": True},
        }
        for name, kwargs in cases.items():
            with self.subTest(drift=name):
                self.refused(cli(repo, "governance", pythonpath=shadow_dist(self.tmp / name, **kwargs)))

    def test_no_git_process_starts_when_verification_refuses(self) -> None:
        out = io.StringIO()
        with mock.patch.object(E, "read_pinned", side_effect=E.Refusal("drift")), \
                mock.patch.object(E, "_git") as runner, \
                contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            code = E.main(["--change-class", "governance", "--repo-root", str(self.tmp), *pin_args(self.tmp)])
        self.assertEqual((code, out.getvalue()), (2, ""))
        runner.assert_not_called()

    def test_class_rule_for_a_non_release_class_is_refused(self) -> None:
        tagger = types.SimpleNamespace(
            _CLASS_RULES={"governance": ["PO.1.4"]},
            compute_tags=lambda cls, files: ["PO.1.4"], format_tag_line=", ".join)
        with self.assertRaises(E.Refusal):
            E.emit("governance", ["a.md"], tagger, frozenset({"hotfix"}), frozenset({"governance"}))

    def test_class_sets_must_be_literal_frozensets(self) -> None:
        release = 'RELEASE_CLASSES = frozenset({"hotfix"})\n'
        for name, source in {
            "absent": release,
            "computed": release + "x = {'governance'}\nNON_RELEASE_CLASSES = frozenset(x)\n",
            "non-string": release + "NON_RELEASE_CLASSES = frozenset({1})\n",
        }.items():
            with self.subTest(case=name), self.assertRaises(E.Refusal):
                E.class_sets(source)

    def test_pinned_class_sets_partition_the_frozen_schema_enum(self) -> None:
        release, non_release = E.class_sets(E.read_pinned(E.CLASSES))
        self.assertEqual(release, {"hotfix", "feature", "breaking"})
        self.assertEqual(non_release, {"governance"})
        schema = json.loads(Path(REAL.locate_file("qor/gates/schema/plan.schema.json")).read_text(encoding="utf-8"))
        self.assertEqual(release | non_release, set(schema["properties"]["change_class"]["enum"]))

    def test_option_shaped_and_malformed_references_are_refused(self) -> None:
        repo = make_repo(self.tmp / "r", DOCTRINE)
        injected = self.tmp / "injected.txt"
        for ref in (f"--output={injected}", "-x", "a..b", "origin/main x", "origin/main\n", "HEAD~1", "@{u}"):
            with self.subTest(ref=ref):
                self.refused(cli(repo, "governance", base=ref))
                self.assertFalse(injected.exists())

    def test_missing_base_reference_is_refused_where_the_frozen_helper_is_vacuous(self) -> None:
        repo = make_repo(self.tmp / "r", DOCTRINE)
        self.refused(cli(repo, "governance", base="origin/absent"))
        with self.assertRaisesRegex(E.Refusal, "does not resolve"):
            E.resolve_base(repo, "origin/absent")
        with self.assertRaisesRegex(E.Refusal, "git diff failed"):
            E.files_touched(repo, "0" * 40)
        frozen = E.load_tagger(E.read_pinned(E.TAGGER))
        self.assertEqual(frozen.files_touched_from_git(repo, "origin/absent"), [])

    def test_branch_identical_to_base_and_missing_repository_are_refused(self) -> None:
        self.refused(cli(make_repo(self.tmp / "r", {}), "governance"))
        self.refused(cli(self.tmp / "no-such-directory", "governance"))

    def test_end_to_end_leaves_the_repository_untouched(self) -> None:
        repo = make_repo(self.tmp / "r", {"qor/references/glossary.md": "g\n"})

        def snapshot() -> tuple:
            listing = sorted(str(p.relative_to(repo)) for p in repo.rglob("*"))
            return (git(repo, "rev-parse", "HEAD"), git(repo, "tag", "--list"),
                    git(repo, "status", "--porcelain"), listing)

        before = snapshot()
        result = cli(repo, "governance")
        self.assertEqual((result.returncode, result.stdout), (0, SEAL_ONLY), result.stderr)
        self.assertEqual(snapshot(), before)


if __name__ == "__main__":
    unittest.main()
