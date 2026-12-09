"""#701: git access of the nested-manifest checker: object verification and refusals.

Needs the installed frozen package; fixtures come from test_version_applicability_nested.py.
Run: python -m unittest discover -s tools/governance -p "test_*nested*.py" -v
"""
from __future__ import annotations

import os
import shutil
import stat
import subprocess
import sys
import unittest
import zlib
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_version_applicability_nested import (  # noqa: E402
    Fixture, G, V, cli, git, make_repo, manifest, run_git)

FORGED = manifest("6.0.14").encode("utf-8")
TAGS = ("v6.0.13", "v6.0.14")
MANIFEST = "pkg/package.json"


def loose(repo: Path, oid: str) -> Path:
    return repo / ".git" / "objects" / oid[:2] / oid[2:]


def forge(path: Path, kind: bytes, data: bytes) -> None:
    """Overwrite a loose object with other content under the same id."""
    os.chmod(path, stat.S_IREAD | stat.S_IWRITE)
    path.write_bytes(zlib.compress(kind + b" %d\0" % len(data) + data))


def write_object(repo: Path, scratch: Path, data: bytes, kind: str = "blob") -> str:
    scratch.write_bytes(data)
    return git(repo, "hash-object", "-w", "--no-filters", "--literally", "-t", kind, str(scratch))


def short_path(path: Path) -> str:
    import ctypes
    buffer = ctypes.create_unicode_buffer(1024)
    ctypes.windll.kernel32.GetShortPathNameW(str(path), buffer, 1024)
    return buffer.value


class GitAccessTests(Fixture):
    def git_accepts(self, repo: Path, kind: str, oid: str, served: bytes) -> None:
        """Control: git alone serves the forged bytes and sees no change at the manifest path."""
        shown = run_git(repo, "cat-file", kind, oid)
        self.assertEqual(shown.returncode, 0, shown.stderr)
        self.assertIn(served, shown.stdout)
        head = git(repo, "rev-parse", "HEAD")
        self.assertEqual(run_git(repo, "diff", "--quiet", head, "--", MANIFEST).returncode, 0)

    def test_forged_loose_blob_is_refused(self) -> None:
        repo = make_repo(self.tmp / "r", tags=TAGS)
        blob = git(repo, "rev-parse", f"HEAD:{MANIFEST}")
        forge(loose(repo, blob), b"blob", FORGED)
        self.git_accepts(repo, "blob", blob, b'"6.0.14"')
        self.refused(cli(repo, self.plan("hotfix")), f"hash mismatch blob {blob}")

    def test_forged_blob_in_an_alternate_store_is_refused(self) -> None:
        source, repo = make_repo(self.tmp / "src", tags=TAGS), self.tmp / "r"
        git(self.tmp, "clone", "-q", "--shared", str(source), str(repo))
        blob = git(repo, "rev-parse", f"HEAD:{MANIFEST}")
        self.assertFalse(loose(repo, blob).exists(), "control: the blob lives only in the alternate store")
        forge(loose(source, blob), b"blob", FORGED)
        self.git_accepts(repo, "blob", blob, b'"6.0.14"')
        self.refused(cli(repo, self.plan("hotfix")), f"hash mismatch blob {blob}")

    def test_forged_non_root_tree_is_refused(self) -> None:
        repo = make_repo(self.tmp / "r", tags=TAGS)
        tree = git(repo, "rev-parse", "HEAD:pkg")
        forged = write_object(repo, self.tmp / "forged.json", FORGED)
        forge(loose(repo, tree), b"tree", b"100644 package.json\0" + bytes.fromhex(forged))
        self.git_accepts(repo, "tree", tree, bytes.fromhex(forged))
        self.assertEqual((repo / MANIFEST).read_text(encoding="utf-8"), manifest("6.0.13"))
        self.refused(cli(repo, self.plan("hotfix")), f"hash mismatch tree {tree}")

    def test_replace_refs_and_grafts_are_refused(self) -> None:
        def replace_blob(repo: Path, blob: str, forged: str) -> None:
            git(repo, "replace", blob, forged)
            self.assertEqual(G.verified(repo, "sha1", "blob", blob), manifest("6.0.13").encode())

        setups = {
            "refs/replace blob": replace_blob,
            "refs/replace commit": lambda repo, blob, forged: git(
                repo, "replace", "HEAD", git(repo, "commit-tree", "HEAD^{tree}", "-m", "other")),
            "grafts": lambda repo, blob, forged: (repo / ".git" / "info" / "grafts").write_text(
                git(repo, "rev-parse", "HEAD") + "\n"),
        }
        for index, (case, setup) in enumerate(setups.items()):
            with self.subTest(case=case):
                repo = make_repo(self.tmp / f"r{index}", tags=TAGS)
                forged = write_object(repo, self.tmp / "forged.json", FORGED)
                setup(repo, git(repo, "rev-parse", f"HEAD:{MANIFEST}"), forged)
                reason = case.split(" ")[0]
                self.refused(cli(repo, self.plan("hotfix")), reason)
                with self.assertRaisesRegex(G.Refusal, reason):
                    G.check_repository(repo)

    def test_malformed_tree_commit_without_tree_and_short_head_are_refused(self) -> None:
        repo = make_repo(self.tmp / "r", tags=TAGS)
        tree = write_object(repo, self.tmp / "tree", b"100644 package.json\0short", "tree")
        git(repo, "update-ref", "refs/heads/main", git(repo, "commit-tree", tree, "-m", "malformed"))
        self.refused(cli(repo, self.plan("hotfix"), "package.json"), "malformed tree")
        commit = write_object(repo, self.tmp / "commit", b"author f <f@x> 0 +0000\n\nno tree\n", "commit")
        with self.assertRaisesRegex(G.Refusal, "tree line"):
            G.manifest_blob(repo, "sha1", commit, "package.json", {"package.json"})
        with mock.patch.object(G, "git", return_value=b"abc123\n"), self.assertRaisesRegex(G.Refusal, "40-hex"):
            G.head_commit(repo)

    def test_sha256_repository_is_refused_naming_the_object_format(self) -> None:
        repo = make_repo(self.tmp / "r", tags=TAGS, init=("--object-format=sha256",))
        self.assertEqual(len(git(repo, "rev-parse", "HEAD")), 64, "control: a sha256 repository")
        self.refused(cli(repo, self.plan("hotfix")), "object format 'sha256'")

    def test_links_submodules_executables_and_missing_directories_are_refused(self) -> None:
        repo, plan = make_repo(self.tmp / "r", tags=TAGS), self.plan("hotfix")
        blob, head = git(repo, "rev-parse", f"HEAD:{MANIFEST}"), git(repo, "rev-parse", "HEAD")
        for mode, oid in (("120000", blob), ("160000", head), ("100755", blob)):
            with self.subTest(mode=mode):
                git(repo, "update-index", "--cacheinfo", f"{mode},{oid},{MANIFEST}")
                git(repo, "commit", "-q", "-m", mode)
                self.refused(cli(repo, plan), f"mode {mode}")
        self.refused(cli(repo, plan, "pkg/missing/package.json"), "not found")

    def test_lone_carriage_return_splits_lines_as_the_frozen_reader_does(self) -> None:
        frozen = V.frozen()
        pattern = frozen.patterns["pyproject.toml"]
        bodies = {"two": b'version = "1.2.3"\rversion = "1.2.4"\n', "one": b'name = "x"\rversion = "1.2.3"\n'}
        for name, body in bodies.items():
            with self.subTest(case=name):
                repo = make_repo(self.tmp / name, {"pyproject.toml": body})
                fmt, head = G.check_repository(repo), G.head_commit(repo)
                _, text = G.manifest_blob(repo, fmt, head, "pyproject.toml", {"pyproject.toml"})
                expected = (repo / "pyproject.toml").read_text(encoding="utf-8")
                self.assertEqual(pattern.findall(text), pattern.findall(expected))
                self.assertNotEqual(len(pattern.findall(body.decode())), len(pattern.findall(text)), "control")
        self.assertEqual(V.current_version(text, pattern), frozen.helpers._parse_version(expected))

    def test_tag_names_are_decoded_as_strict_utf8(self) -> None:
        repo, plan = make_repo(self.tmp / "r", tags=("v6.0.13", "vÁ")), self.plan("hotfix")
        got = self.verdict(cli(repo, plan))
        self.assertEqual((got["tag_count"], got["highest_tag"]), (2, "v6.0.13"))
        self.assertIn("vÁ", G.tag_names(repo))
        with open(repo / ".git" / "packed-refs", "ab") as refs:
            refs.write(git(repo, "rev-parse", "HEAD").encode("ascii") + b" refs/tags/v\xff\n")
        self.assertIn(b"v\xff", run_git(repo, "tag", "--list", "v*").stdout, "control: git lists it")
        self.refused(cli(repo, plan), "UTF-8")
        with self.assertRaisesRegex(G.Refusal, "UTF-8"):
            G.text(b"\xff")

    def test_repository_root_forms_and_git_environment(self) -> None:
        repo, plan = make_repo(self.tmp / "r", tags=TAGS), self.plan("hotfix")
        baseline = self.verdict(cli(repo, plan), 1)
        self.refused(cli(repo, plan, root=repo / "pkg"), "top level")
        forms = [str(repo / "pkg" / "..")]
        if os.name == "nt":
            forms = [str(repo).replace("\\", "/"), str(repo)[0].swapcase() + str(repo)[1:], short_path(repo)]
        for form in forms:
            with self.subTest(form=form):
                self.assertNotEqual(form, str(repo))
                self.assertEqual(self.verdict(cli(repo, plan, root=form), 1), baseline)
        other = make_repo(self.tmp / "other", tags=("v9.0.0",))
        env = dict(os.environ, GIT_DIR=str(other / ".git"))
        control = subprocess.run(["git", "tag", "--list"], cwd=repo, env=env, capture_output=True, text=True)
        self.assertEqual(control.stdout, "v9.0.0\n", "control: GIT_DIR redirects git")
        self.assertEqual(self.verdict(cli(repo, plan, env=env), 1), baseline)

    def test_uncommitted_or_staged_manifest_edit_is_refused(self) -> None:
        repo = make_repo(self.tmp / "r", tags=TAGS)
        (repo / MANIFEST).write_text(manifest("6.0.20"), encoding="utf-8")
        self.refused(cli(repo, self.plan("hotfix")), "differs")
        git(repo, "add", MANIFEST)
        self.refused(cli(repo, self.plan("hotfix")), "differs")

    @unittest.skipUnless(os.name == "nt", "directory junctions exist only on Windows")
    def test_junction_replacing_a_parent_directory_is_refused(self) -> None:
        import _winapi
        repo, other = make_repo(self.tmp / "r", tags=TAGS), self.tmp / "other"
        other.mkdir()
        (other / "package.json").write_text(manifest("6.0.20"), encoding="utf-8")
        shutil.rmtree(repo / "pkg")
        _winapi.CreateJunction(str(other), str(repo / "pkg"))
        self.refused(cli(repo, self.plan("hotfix")), "differs")

    def test_paths_outside_the_allowlist_or_the_tree_are_refused(self) -> None:
        files = {MANIFEST: manifest("6.0.13"), "pkg/setup.py": "x\n", "a b/package.json": manifest("6.0.13"),
                 "dir/package.json/a.txt": "x\n"}
        repo = make_repo(self.tmp / "r", files, tags=TAGS)
        (repo / "loose").mkdir()
        (repo / "loose" / "package.json").write_text(manifest("6.0.13"), encoding="utf-8")
        cases = {"../x/package.json": "manifest path", "/abs/package.json": "manifest path",
                 "pkg/./package.json": "manifest path", "pkg/setup.py": "manifest path",
                 "a b/package.json": "manifest path", "loose/package.json": "not found",
                 "dir/package.json": "mode 40000"}
        for path, reason in cases.items():
            with self.subTest(path=path):
                self.refused(cli(repo, self.plan("hotfix"), path), reason)

    def test_shallow_clone_is_refused(self) -> None:
        source = make_repo(self.tmp / "src", tags=TAGS)
        (source / "b.txt").write_text("b\n", encoding="utf-8")
        git(source, "add", "-A")
        git(source, "commit", "-q", "-m", "second")
        repo = self.tmp / "r"
        git(self.tmp, "clone", "-q", "--depth", "1", source.as_uri(), str(repo))
        self.assertEqual(git(repo, "rev-parse", "--is-shallow-repository"), "true", "control: shallow")
        self.refused(cli(repo, self.plan("hotfix")), "shallow")

    def test_column_configuration_does_not_merge_tags(self) -> None:
        tags = tuple(f"v6.0.{n}" for n in range(14))
        repo, plan = make_repo(self.tmp / "r", tags=tags), self.plan("feature")
        baseline = self.verdict(cli(repo, plan))
        git(repo, "config", "column.ui", "always")
        self.assertLess(len(git(repo, "tag", "--list", "v*").splitlines()), len(tags), "control: columns merge")
        self.assertEqual(self.verdict(cli(repo, plan)), baseline)
        self.assertEqual((baseline["tag_count"], baseline["highest_tag"]), (len(tags), "v6.0.13"))

    def test_manifest_bytes_must_be_utf8(self) -> None:
        repo = make_repo(self.tmp / "r", {MANIFEST: b'{"version": "6.0.13", "n": "\xff"}\n'}, tags=TAGS)
        self.refused(cli(repo, self.plan("hotfix")), "UTF-8")

    def test_manifest_needs_exactly_one_version_match(self) -> None:
        bodies = {"two": '{"version": "6.0.13", "x": {"version": "6.0.14"}}\n', "none": '{"name": "fixture"}\n'}
        for name, body in bodies.items():
            with self.subTest(case=name):
                repo = make_repo(self.tmp / name, {MANIFEST: body})
                self.refused(cli(repo, self.plan("hotfix")), "version matches")

    def test_repository_root_must_be_a_directory(self) -> None:
        repo = make_repo(self.tmp / "r")
        self.refused(cli(repo, self.plan("governance"), root=self.tmp / "absent"), "not a directory")


if __name__ == "__main__":
    unittest.main()
