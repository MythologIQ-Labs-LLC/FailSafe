"""#701: working-tree identity and change-class declaration rules of the nested-manifest checker.

Needs the installed frozen package; fixtures come from test_version_applicability_nested.py.
Run: python -X pycache_prefix=<fresh dir> -m unittest discover -s tools/governance -p "test_*nested*.py" -v
"""
from __future__ import annotations

import hashlib
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_version_applicability_nested import (  # noqa: E402
    CHECKER, Fixture, V, cli, git, make_repo, manifest)

MANIFEST = "pkg/package.json"
FLAGS = ("-I", *(("-X", f"pycache_prefix={sys.pycache_prefix}") if sys.pycache_prefix else ()))
LF = manifest("6.0.13").encode("utf-8")
CRLF = LF.replace(b"\n", b"\r\n")


def link_directory(target: Path, link: Path) -> None:
    """A junction on Windows (no privilege needed), a symbolic link elsewhere."""
    if os.name == "nt":
        import _winapi
        _winapi.CreateJunction(str(target), str(link))
    else:
        os.symlink(target, link, target_is_directory=True)


class IdentityTests(Fixture):
    def run_checker(self, repo: Path, plan: Path):
        return cli(repo, plan, MANIFEST, flags=FLAGS)

    def dirty_under(self, flag: str) -> None:
        repo = make_repo(self.tmp / "r")
        (repo / MANIFEST).write_text(manifest("9.9.9"), encoding="utf-8")
        git(repo, "update-index", flag, MANIFEST)
        self.refused(self.run_checker(repo, self.plan("feature")), "differs from commit")

    def test_dirty_manifest_under_assume_unchanged_is_refused(self) -> None:
        self.dirty_under("--assume-unchanged")

    def test_dirty_manifest_under_skip_worktree_is_refused(self) -> None:
        self.dirty_under("--skip-worktree")

    def test_configured_fsmonitor_program_is_not_run(self) -> None:
        repo = make_repo(self.tmp / "r")
        marker, hook = self.tmp / "fsmonitor-ran", self.tmp / "fsmonitor.sh"
        hook.write_text(f"#!/bin/sh\necho ran > '{marker.as_posix()}'\nexit 1\n", encoding="utf-8")
        hook.chmod(0o755)
        git(repo, "config", "core.fsmonitor", hook.as_posix())
        got = self.verdict(self.run_checker(repo, self.plan("feature")))
        self.assertEqual(got["target"], [6, 1, 0])
        self.assertFalse(marker.exists(), "the configured fsmonitor program ran")

    def test_crlf_image_of_an_lf_blob_is_accepted(self) -> None:
        repo = make_repo(self.tmp / "r", {MANIFEST: LF})
        git(repo, "config", "core.autocrlf", "false")  # the answer must not depend on line-ending settings
        blob = git(repo, "rev-parse", f"HEAD:{MANIFEST}")
        (repo / MANIFEST).write_bytes(CRLF)
        got = self.verdict(self.run_checker(repo, self.plan("feature")))
        self.assertEqual((got["target"], got["blob"]), ([6, 1, 0], blob))

    def test_near_images_are_refused(self) -> None:
        repo = make_repo(self.tmp / "r", {MANIFEST: LF})
        git(repo, "config", "core.autocrlf", "true")  # git would normalize these; the checker must not
        partial = LF.replace(b"\n", b"\r\n", 1)
        for data in (partial, CRLF + b"\n", CRLF.replace(b"6.0.13", b"6.0.14")):
            with self.subTest(data=data):
                (repo / MANIFEST).write_bytes(data)
                self.refused(self.run_checker(repo, self.plan("feature")), "differs from commit")

    def test_crlf_working_copy_of_a_blob_holding_cr_is_refused(self) -> None:
        held = LF.replace(b'"fixture"', b'"fix\rture"')
        repo = make_repo(self.tmp / "r", {MANIFEST: held})
        (repo / MANIFEST).write_bytes(held.replace(b"\n", b"\r\n"))
        self.refused(self.run_checker(repo, self.plan("feature")), "differs from commit")

    def test_linked_ancestor_directory_is_refused(self) -> None:
        repo, other = make_repo(self.tmp / "r"), self.tmp / "other"
        other.mkdir()
        (other / "package.json").write_bytes((repo / MANIFEST).read_bytes())
        shutil.rmtree(repo / "pkg")
        link_directory(other, repo / "pkg")
        self.refused(self.run_checker(repo, self.plan("feature")), "'pkg' is a link")

    def test_linked_leaf_is_refused(self) -> None:
        repo = make_repo(self.tmp / "r")
        copy = self.tmp / "copy.json"
        copy.write_bytes((repo / MANIFEST).read_bytes())
        (repo / MANIFEST).unlink()
        try:
            os.symlink(copy, repo / MANIFEST)
        except OSError as exc:
            self.skipTest(f"file symbolic links unavailable on this host ({exc.__class__.__name__})")
        self.refused(self.run_checker(repo, self.plan("feature")), "'pkg/package.json' is a link")


class DeclarationTests(Fixture):
    def plan_text(self, name: str, text: str) -> Path:
        path = self.tmp / f"{name}.md"
        path.write_text(text, encoding="utf-8")
        return path

    def test_conflicting_change_class_declarations_are_refused_in_either_order(self) -> None:
        repo = make_repo(self.tmp / "r")
        for first, second in (("governance", "feature"), ("feature", "governance")):
            with self.subTest(first=first):
                plan = self.plan_text(first, f"**change_class**: {first}\n\n**change_class**: {second}\n")
                self.refused(cli(repo, plan, MANIFEST, flags=FLAGS), "change_class")

    def test_duplicate_or_extra_invalid_declaration_is_refused(self) -> None:
        repo = make_repo(self.tmp / "r")
        texts = {"duplicate": "**change_class**: feature\n**change_class**: feature\n",
                 "invalid": "**change_class**: feature\n**change_class**: hotfx\n"}
        for name, text in texts.items():
            with self.subTest(name=name):
                self.refused(cli(repo, self.plan_text(name, text), MANIFEST, flags=FLAGS), "change_class")

    def test_class_and_plan_sha256_come_from_the_same_bytes(self) -> None:
        repo = make_repo(self.tmp / "r")
        plan, fz = self.plan("feature"), V.frozen()
        opens, real = [], Path.open

        def counting(path: Path, *args, **kwargs):
            if Path(path) == plan:
                opens.append(args or kwargs)
            return real(path, *args, **kwargs)

        with mock.patch.object(Path, "open", counting):
            got = V.verdict(plan, repo, MANIFEST, fz)
        self.assertEqual(len(opens), 1, f"the plan was opened {len(opens)} times")
        self.assertEqual(got["plan_sha256"], hashlib.sha256(plan.read_bytes()).hexdigest())
        self.assertEqual(got["change_class"], "feature")

    def test_repository_root_is_required(self) -> None:
        repo = make_repo(self.tmp / "r")
        cmd = [sys.executable, *FLAGS, str(CHECKER), "--plan", str(self.plan("feature")), "--manifest", MANIFEST]
        result = subprocess.run(cmd, capture_output=True, text=True, cwd=repo)
        self.assertEqual((result.returncode, result.stdout), (2, ""), result.stderr)
        self.assertIn("--repo-root", result.stderr)


class ManifestVersionTests(Fixture):
    def refuses(self, files: dict, path: str, reason: str) -> None:
        repo = make_repo(self.tmp / path.replace("/", "_"), files)
        self.refused(cli(repo, self.plan("feature"), path, flags=FLAGS), reason)

    def test_repeated_json_keys_are_refused_at_any_depth(self) -> None:
        cases = {"root": '{"name": "f", "version": "6.0.13", "version": "9.0.0-rc.1"}\n',
                 "nested": '{"version": "6.0.13", "engines": {"node": "1", "node": "2"}}\n'}
        for name, text in cases.items():
            with self.subTest(name=name):
                self.refuses({f"{name}/package.json": text}, f"{name}/package.json", "repeats the key")

    def test_version_outside_the_canonical_root_is_refused(self) -> None:
        cases = {"json/package.json": ('{"name": "f", "config": {"version": "6.0.13"}}\n', "root object"),
                 "py/pyproject.toml": ('[project]\nname = "f"\ndynamic = ["version"]\n\n[tool.x]\nversion = "6.0.13"\n',
                                       "project"),
                 "rs/Cargo.toml": ('[workspace.package]\nversion = "6.0.13"\n', "package"),
                 "bad/package.json": ('{"version": "6.0.13",}\n', "does not parse"),
                 "nan/package.json": ('{"version": "6.0.13", "x": NaN}\n', "non-JSON constant"),
                 "list/package.json": ('[{"version": "6.0.13"}]\n', "root object"),
                 "aot/pyproject.toml": ('[[project]]\nversion = "6.0.13"\n', "project"),
                 "str/pyproject.toml": ('project = "x"\n\n[tool.y]\nversion = "6.0.13"\n', "project"),
                 "aot/Cargo.toml": ('[[package]]\nversion = "6.0.13"\n', "package")}
        for path, (text, reason) in cases.items():
            with self.subTest(path=path):
                self.refuses({path: text}, path, reason)

if __name__ == "__main__":
    unittest.main()
