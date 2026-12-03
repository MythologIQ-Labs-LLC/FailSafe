"""#699: SSDF practice line for non-release change classes on frozen qor-logic 0.176.1.

The frozen plan schema and version-applicability validator accept the
``governance`` change class, and /qor-substantiate skips the version bump and
tag for it, but the frozen ``ssdf_tagger`` command line rejects it. This tool
emits the line for a non-release class from the frozen tagger's own functions.

It never imports ``qor``. It reads the two frozen files, refuses unless their
bytes hash to the pinned digests, and executes exactly those bytes. Release
classes are refused (use ``qor-logic scripts ssdf_tagger``); unknown classes
are refused. It writes nothing and bumps, tags and records nothing.

Source binding (ssdf_source_binding.py, executed from its source bytes): the
line is computed from committed changes only, so it refuses unless HEAD, the
base and the committed plan equal their pins, no index entry is flagged
skip-worktree or assume-unchanged, and nothing is pending outside the cycle's
own evidence directory, its session's gate directory and seven docs files.

Trusted, not pinned: the Python interpreter and its standard library, the git
executable and the repository's git configuration, and the in-tree source of
this file and of the binding module. Retire this tool when a supported native
emitter accepts the class. See tools/governance/README.md.

Usage: python -I -X pycache_prefix=<fresh empty dir> ssdf_governance_emit.py --change-class governance
  --expect-head <commit> --expect-base <commit> --plan <plan> --expect-plan-sha256 <sha256>
  --evidence-issue <N> --session <session> [--base-ref origin/main] [--repo-root .]
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import importlib.abc
import importlib.util
import re
import subprocess
import sys
from importlib.metadata import PackageNotFoundError, distribution
from pathlib import Path
from types import ModuleType

PINNED_VERSION = "0.176.1"
TAGGER = "qor/scripts/ssdf_tagger.py"
CLASSES = "qor/scripts/version_applicability.py"
PINNED_SHA256 = {
    TAGGER: "055cfec8cd3ee582bc20ed65cc0b5bdf1e7ff227de1ef745bd0abba53e7c166a",
    CLASSES: "64782f68e5ff43c137cdb72fb66445601c006553be774d6426d073dbcde515ac",
}
_REF = re.compile(r"[A-Za-z0-9][A-Za-z0-9._/-]*")
_COMMIT = re.compile(r"[0-9a-f]{40}")


class _PinnedSource(importlib.abc.InspectLoader):
    """Loads a module from source text already in hand; no file or cache lookup."""

    def __init__(self, source: str) -> None:
        self._source = source

    def get_source(self, fullname: str) -> str:
        return self._source

    def is_package(self, fullname: str) -> bool:
        return False


def _exec_source(name: str, source: str) -> ModuleType:
    """Execute exactly ``source`` as a private module (not in sys.modules)."""
    loader = _PinnedSource(source)
    module = importlib.util.module_from_spec(importlib.util.spec_from_loader(name, loader))
    loader.exec_module(module)
    return module


def _load_binding() -> ModuleType:
    """The sibling binding module, from its source bytes; never a bytecode cache."""
    source = Path(__file__).with_name("ssdf_source_binding.py").read_bytes().decode("utf-8")
    return _exec_source("failsafe_ssdf_source_binding", source)


_binding = _load_binding()
Refusal = _binding.Refusal


def read_pinned(relative: str) -> str:
    """Return the frozen file's text, only if its bytes hash to the pin."""
    try:
        dist = distribution("qor-logic")
        data = Path(dist.locate_file(relative)).read_bytes()
    except (PackageNotFoundError, OSError) as exc:
        raise Refusal(f"frozen qor-logic file unavailable: {relative} ({exc})") from exc
    if dist.version != PINNED_VERSION:
        raise Refusal(f"qor-logic {dist.version} is not the pinned {PINNED_VERSION}")
    digest = hashlib.sha256(data).hexdigest()
    if digest != PINNED_SHA256[relative]:
        raise Refusal(f"{relative} sha256 {digest} is not the pinned digest")
    return data.decode("utf-8")


def load_tagger(source: str) -> ModuleType:
    """Execute exactly ``source`` as a private module (not in sys.modules)."""
    return _exec_source("failsafe_pinned_ssdf_tagger", source)


def _literal_frozenset(tree: ast.Module, name: str) -> frozenset[str]:
    for node in tree.body:
        if not isinstance(node, ast.Assign) or len(node.targets) != 1:
            continue
        target, value = node.targets[0], node.value
        if not isinstance(target, ast.Name) or target.id != name:
            continue
        literal = (isinstance(value, ast.Call) and isinstance(value.func, ast.Name)
                   and value.func.id == "frozenset" and len(value.args) == 1
                   and not value.keywords and isinstance(value.args[0], ast.Set))
        items = [e.value for e in value.args[0].elts if isinstance(e, ast.Constant)] if literal else []
        if not literal or len(items) != len(value.args[0].elts) or not all(isinstance(i, str) for i in items):
            raise Refusal(f"{name} is not a literal frozenset of strings")
        return frozenset(items)
    raise Refusal(f"{name} is not defined in the frozen validator")


def class_sets(source: str) -> tuple[frozenset[str], frozenset[str]]:
    """Read (release, non-release) class sets from ``source`` without executing it."""
    tree = ast.parse(source)
    return _literal_frozenset(tree, "RELEASE_CLASSES"), _literal_frozenset(tree, "NON_RELEASE_CLASSES")


def _git(repo_root: Path, *args: str, text: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=str(repo_root), capture_output=True,
                          text=text, shell=False, check=False)


def resolve_base(repo_root: Path, base_ref: str) -> str:
    """Resolve ``base_ref`` to a commit id; refuse anything that is not a plain ref name."""
    if not _REF.fullmatch(base_ref) or ".." in base_ref:
        raise Refusal(f"base reference {base_ref!r} is not a plain reference name")
    result = _git(repo_root, "rev-parse", "--verify", "--quiet", "--end-of-options",
                  f"{base_ref}^{{commit}}")
    commit = result.stdout.strip()
    if result.returncode != 0 or not _COMMIT.fullmatch(commit):
        raise Refusal(f"base reference {base_ref!r} does not resolve to a commit")
    return commit


def files_touched(repo_root: Path, base_commit: str) -> list[str]:
    """Files changed between the base commit and HEAD; refuse on failure or none."""
    result = _git(repo_root, "diff", "--name-only", f"{base_commit}...HEAD")
    if result.returncode != 0:
        raise Refusal(f"git diff failed with exit {result.returncode}: {result.stderr.strip()}")
    files = [line for line in result.stdout.splitlines() if line.strip()]
    if not files:
        raise Refusal("no files changed against the base; an SSDF line would be vacuous")
    return files


def emit(change_class: str, files: list[str], tagger: ModuleType,
         release: frozenset[str], non_release: frozenset[str]) -> str:
    """The SSDF line for a non-release class, from the frozen tagger functions."""
    if change_class in release:
        raise Refusal(f"{change_class!r} is a release class; use `qor-logic scripts ssdf_tagger`")
    if change_class not in non_release:
        raise Refusal(f"{change_class!r} is not a change class the frozen validator accepts")
    if change_class in tagger._CLASS_RULES:
        raise Refusal(f"the frozen tagger holds a class rule for {change_class!r}")
    return tagger.format_tag_line(tagger.compute_tags(change_class, files))


def _run(args: argparse.Namespace) -> str:
    tagger_source = read_pinned(TAGGER)
    classes_source = read_pinned(CLASSES)
    tagger = load_tagger(tagger_source)
    release, non_release = class_sets(classes_source)
    repo_root = Path(args.repo_root)
    if not repo_root.is_dir():
        raise Refusal(f"repository root {args.repo_root!r} is not a directory")
    run = _git  # looked up at call time, so a patched _git reaches every binding check
    prefixes = _binding.admissible_prefixes(args.evidence_issue, args.session)
    _binding.check_head(run, repo_root, args.expect_head)
    pending = _binding.pending_paths(run, repo_root)
    _binding.check_state(pending, _binding.flagged_paths(run, repo_root), prefixes)
    _binding.check_plan(run, repo_root, args.plan, args.expect_plan_sha256)
    base_commit = resolve_base(repo_root, args.base_ref)
    _binding.check_base(base_commit, args.expect_base)
    return emit(args.change_class, files_touched(repo_root, base_commit), tagger, release, non_release)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--change-class", required=True)
    parser.add_argument("--base-ref", default="origin/main")
    parser.add_argument("--repo-root", default=".")
    for pin in ("--expect-head", "--expect-base", "--plan", "--expect-plan-sha256", "--evidence-issue", "--session"):
        parser.add_argument(pin, required=True)
    args = parser.parse_args(argv)
    try:
        line = _run(args)
    except Refusal as exc:
        print(f"REFUSED: {exc}", file=sys.stderr)
        return 2
    print(line)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
