"""#701: verdicts of the nested-manifest checker and parity with frozen qor-logic 0.176.1.

Needs the installed frozen package; fixtures are shared with test_nested_manifest_git.py.
Run: python -m unittest discover -s tools/governance -p "test_*nested*.py" -v
"""
from __future__ import annotations

import contextlib
import dataclasses
import hashlib
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from importlib.metadata import distribution
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
CHECKER = HERE / "version_applicability_nested.py"
sys.path.insert(0, str(HERE))
import nested_manifest_git as G  # noqa: E402
import version_applicability_nested as V  # noqa: E402

REAL = distribution("qor-logic")
PYPROJECT = '[project]\nname = "fixture"\nversion = "1.2.3"\n'


def manifest(version: str) -> str:
    return '{\n  "name": "fixture",\n  "version": "%s"\n}\n' % version


def run_git(cwd: Path, *args: str) -> subprocess.CompletedProcess:
    cmd = ["git", "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
           "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", *args]
    return subprocess.run(cmd, cwd=cwd, capture_output=True)


def git(cwd: Path, *args: str) -> str:
    result = run_git(cwd, *args)
    assert result.returncode == 0, result.stderr
    return result.stdout.decode("utf-8").strip()


def make_repo(root: Path, files: dict | None = None, tags=("v6.0.13",), init=()) -> Path:
    root.mkdir(parents=True)
    git(root, "init", "-q", "-b", "main", *init)
    for name, data in (files or {"pkg/package.json": manifest("6.0.13")}).items():
        (root / name).parent.mkdir(parents=True, exist_ok=True)
        (root / name).write_bytes(data if isinstance(data, bytes) else data.encode("utf-8"))
    git(root, "add", "-A")
    git(root, "commit", "-q", "-m", "base")
    for tag in tags:
        git(root, "tag", tag)
    return root


def cli(repo: Path, plan: Path, path: str = "pkg/package.json", *, root=None, env=None, flags=()):
    cmd = [sys.executable, *flags, str(CHECKER), "--plan", str(plan), "--manifest", path,
           "--repo-root", str(root or repo)]
    return subprocess.run(cmd, capture_output=True, text=True, env=env, cwd=repo.parent)


def frozen_validate(repo: Path, plan: Path) -> dict:  # frozen result, the fixture as working directory
    code = ("import dataclasses, json, sys; from qor.scripts import version_applicability as v; "
            "print(json.dumps(dataclasses.asdict(v.validate(sys.argv[1], '.'))))")
    result = subprocess.run([sys.executable, "-c", code, str(plan)], cwd=repo, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    return json.loads(result.stdout)


def shadow_dist(root: Path, version: str = "0.176.1", edit: tuple | None = None) -> Path:
    info = root / "qor_logic-0.176.1.dist-info"
    info.mkdir(parents=True)
    (info / "METADATA").write_text(f"Metadata-Version: 2.1\nName: qor-logic\nVersion: {version}\n", encoding="utf-8")
    for rel in V.PINNED_SHA256:
        data = Path(REAL.locate_file(rel)).read_bytes()
        if edit and edit[0] == rel:
            assert edit[1] in data
            data = data.replace(edit[1], edit[2], 1)
        (root / rel).parent.mkdir(parents=True, exist_ok=True)
        (root / rel).write_bytes(data)
    return root


def edit_line(source: str, name: str, old: str, new: str) -> str:
    lines = source.split("\n")
    index = next(i for i, line in enumerate(lines) if line.startswith(f"{name} = ") and old in line)
    lines[index] = lines[index].replace(old, new, 1)
    return "\n".join(lines)


class Fixture(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)

    def plan(self, cls: str) -> Path:
        path = self.tmp / f"plan-{cls}.md"
        path.write_text(f"# Plan\n\n**change_class**: {cls}\n", encoding="utf-8")
        return path

    def verdict(self, result, code: int = 0) -> dict:
        self.assertEqual(result.returncode, code, result.stderr)
        return json.loads(result.stdout)

    def refused(self, result, reason: str = "") -> None:
        self.assertEqual((result.returncode, result.stdout), (2, ""), result.stderr)
        self.assertIn("REFUSED: ", result.stderr)
        self.assertIn(reason, result.stderr)


class VerdictTests(Fixture):
    def test_release_classes_give_the_frozen_targets(self) -> None:
        repo = make_repo(self.tmp / "r")
        for cls, target in (("hotfix", [6, 0, 14]), ("feature", [6, 1, 0]), ("breaking", [7, 0, 0])):
            with self.subTest(cls=cls):
                got = self.verdict(cli(repo, self.plan(cls)))
                self.assertEqual((got["ok"], got["classification"], got["change_class"], got["target"],
                                  got["current_highest"]), (True, "release", cls, target, [6, 0, 13]))

    def test_target_not_above_the_highest_tag_is_not_ok(self) -> None:
        repo = make_repo(self.tmp / "r", tags=("v6.0.13", "v6.0.14"))
        got = self.verdict(cli(repo, self.plan("hotfix")), 1)
        self.assertEqual((got["ok"], got["reason"]), (False, "target v6.0.14 <= current highest v6.0.14"))

    def test_governance_is_version_not_applicable(self) -> None:
        got = self.verdict(cli(make_repo(self.tmp / "r"), self.plan("governance")))
        self.assertEqual((got["ok"], got["classification"], got["target"], got["reason"]),
                         (True, "version-not-applicable", None, "non-release governance cycle; no version bump expected"))

    def test_parity_with_the_frozen_validator_on_a_root_pyproject(self) -> None:
        cases = [(("v1.2.3",), cls) for cls in ("hotfix", "feature", "breaking", "governance")]
        cases.append((("v1.2.3", "v1.2.4"), "hotfix"))
        for index, (tags, cls) in enumerate(cases):
            with self.subTest(tags=tags, cls=cls):
                repo = make_repo(self.tmp / f"r{index}", {"pyproject.toml": PYPROJECT}, tags=tags)
                expected = frozen_validate(repo, self.plan(cls))
                result = cli(repo, self.plan(cls), "pyproject.toml")
                self.assertEqual(result.returncode, 0 if expected["ok"] else 1, result.stderr)
                ours = json.loads(result.stdout)
                self.assertEqual({key: ours[key] for key in expected}, expected)
        self.assertFalse(expected["ok"], "control: the last case is a hotfix that is not ok")

    def test_pattern_call_shapes_are_pinned_exactly(self) -> None:
        from qor.scripts import version_backends as frozen  # test side only; the checker never imports qor
        sources = [V.read_pinned(rel) for rel in (V.HELPERS, V.CLASSES, V.BACKENDS)]
        patterns = V.frozen_from_sources(*sources).patterns
        expected = {"pyproject.toml": frozen._TOML_RE, "Cargo.toml": frozen._TOML_RE, "package.json": frozen._JSON_RE}
        self.assertEqual({name: (p.pattern, p.flags) for name, p in patterns.items()},
                         {name: (p.pattern, p.flags) for name, p in expected.items()})
        self.assertIs(V.Refusal, G.Refusal)
        for name, old, new in (("_TOML_RE", ", re.MULTILINE)", ")"),
                               ("_TOML_RE", "re.MULTILINE)", "re.MULTILINE | re.IGNORECASE)"),
                               ("_JSON_RE", "')", "', re.IGNORECASE)"),
                               ("_JSON_RE", "')", "', re.MULTILINE)")):
            with self.subTest(name=name, new=new), self.assertRaisesRegex(G.Refusal, name):
                V.frozen_from_sources(sources[0], sources[1], edit_line(sources[2], name, old, new))

    def test_missing_or_unknown_class_or_plan_is_refused_without_a_traceback(self) -> None:
        repo, fz = make_repo(self.tmp / "r"), V.frozen()
        for name, text in (("none", "# Plan\n"), ("infra", "**change_class**: infrastructure\n"), ("absent", None)):
            with self.subTest(header=name):
                plan = self.tmp / f"{name}.md"
                if text is not None:
                    plan.write_text(text, encoding="utf-8")
                result = cli(repo, plan)
                self.refused(result, "change_class" if text else "")
                self.assertNotIn("Traceback", result.stderr)
                with self.assertRaises(G.Refusal if text else OSError):
                    V.verdict(plan, repo, "pkg/package.json", fz)
        with self.assertRaisesRegex(G.Refusal, "not a change class"):
            V.verdict(self.plan("feature"), repo, "pkg/package.json", dataclasses.replace(fz, release={"hotfix"}))

    def test_output_binds_the_plan_head_blob_and_tags(self) -> None:
        repo, plan = make_repo(self.tmp / "r", tags=("v6.0.9", "v6.0.13")), self.plan("hotfix")
        result = cli(repo, plan)
        got = self.verdict(result)
        self.assertEqual(got["plan_sha256"], hashlib.sha256(plan.read_bytes()).hexdigest())
        self.assertEqual((got["tag_count"], got["highest_tag"], got["manifest"]), (2, "v6.0.13", "pkg/package.json"))
        self.assertEqual((got["head"], got["blob"]),
                         (git(repo, "rev-parse", "HEAD"), git(repo, "rev-parse", "HEAD:pkg/package.json")))
        self.assertEqual(cli(repo, plan, flags=("-I", "-B")).stdout, result.stdout)

    def test_pinned_bytes_and_version_are_required_and_a_shadow_package_is_ignored(self) -> None:
        repo, plan = make_repo(self.tmp / "r"), self.plan("hotfix")
        baseline = cli(repo, plan).stdout
        pinned = dict(os.environ, PYTHONPATH=str(shadow_dist(self.tmp / "ok")))
        self.assertEqual(cli(repo, plan, env=pinned).stdout, baseline, "control: the shadow distribution is read")
        cases = {
            "helpers": {"edit": (V.HELPERS, b"precondition blocks", b"precondition block5")},
            "classes": {"edit": (V.CLASSES, b'"governance"', b'"governancf"')},
            "backends": {"edit": (V.BACKENDS, b"Pluggable", b"Pluggablf")},
            "version": {"version": "0.176.2"},
        }
        for name, kwargs in cases.items():
            with self.subTest(drift=name):
                shadow = shadow_dist(self.tmp / name, **kwargs)
                self.refused(cli(repo, plan, env=dict(os.environ, PYTHONPATH=str(shadow))), "pinned")
        scripts = self.tmp / "shadow" / "qor" / "scripts"
        scripts.mkdir(parents=True)
        for pkg in (scripts.parent, scripts):
            (pkg / "__init__.py").write_text("", encoding="utf-8")
        (scripts / "governance_helpers.py").write_text("def _compute_new(*a):\n    return 99, 0, 0\n", encoding="utf-8")
        env = dict(os.environ, PYTHONPATH=str(self.tmp / "shadow"))
        probe = "from qor.scripts import governance_helpers as g; print(g._compute_new(1, 2, 3, 'hotfix'))"
        control = subprocess.run([sys.executable, "-c", probe], capture_output=True, text=True, env=env)
        self.assertEqual(control.stdout, "(99, 0, 0)\n", "control: the shadow must be importable")
        self.assertEqual(cli(repo, plan, env=env).stdout, baseline)

    def test_no_git_process_starts_when_pinned_verification_refuses(self) -> None:
        argv = ["--plan", str(self.plan("hotfix")), "--manifest", "pkg/package.json",
                "--repo-root", str(make_repo(self.tmp / "r"))]
        out = io.StringIO()
        with mock.patch.object(V, "read_pinned", side_effect=G.Refusal("drift")), \
                mock.patch("subprocess.run") as runner, \
                contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
            code = V.main(argv)
        self.assertEqual((code, out.getvalue()), (2, ""))
        runner.assert_not_called()

    def test_run_leaves_the_fixture_unchanged(self) -> None:
        repo = make_repo(self.tmp / "r", tags=("v6.0.13", "v6.0.14"))

        def snapshot() -> tuple:
            return (git(repo, "rev-parse", "HEAD"), git(repo, "tag", "--list"), git(repo, "status", "--porcelain"),
                    sorted(str(p.relative_to(repo)) for p in repo.rglob("*")))

        before = snapshot()
        self.verdict(cli(repo, self.plan("hotfix")), 1)
        self.verdict(cli(repo, self.plan("governance")))
        self.assertEqual(snapshot(), before)

    def test_vacuous_tag_sets_are_refused_where_the_frozen_guard_passes(self) -> None:
        for index, tags in enumerate(((), ("vnext", "v1.0.0-rc.1", "v2"))):
            with self.subTest(tags=tags):
                repo = make_repo(self.tmp / f"r{index}", {"pyproject.toml": PYPROJECT}, tags=tags)
                self.assertTrue(frozen_validate(repo, self.plan("hotfix"))["ok"], "control: frozen guard passes")
                self.refused(cli(repo, self.plan("hotfix"), "pyproject.toml"), "no parseable")
                got = self.verdict(cli(repo, self.plan("governance"), "pyproject.toml"))
                self.assertEqual((got["classification"], got["current_highest"], got["tag_count"]),
                                 ("version-not-applicable", None, len(tags)))


if __name__ == "__main__":
    unittest.main()
