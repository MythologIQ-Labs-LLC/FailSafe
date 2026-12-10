"""#701: version applicability for an explicitly named nested manifest on frozen qor-logic 0.176.1.

The frozen ``version_applicability.validate`` reads only the root
``pyproject.toml``. This tool returns the verdict that validator would return
if it could read one explicitly named manifest, committed at ``HEAD`` as a
regular file, using the frozen release's own functions and patterns.

It never imports ``qor``. It reads three frozen files, refuses unless their
bytes hash to the pinned digests, executes only the verified
``governance_helpers`` bytes and reads literals from the other two with
``ast``. Every git object it reads is checked against its id
(nested_manifest_git.py). It writes nothing and bumps, tags and records nothing.

Trusted, not pinned: the Python interpreter and its module search path, the
git executable and the repository's git configuration, and the completeness of
the local ``v*`` tag set (run ``git fetch --tags origin`` first). See
tools/governance/README.md.

Usage: python version_applicability_nested.py --plan <plan.md> --manifest <path> --repo-root <root>
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import importlib.abc
import importlib.util
import json
import re
import subprocess
import sys
from dataclasses import dataclass
from importlib.metadata import PackageNotFoundError, distribution
from pathlib import Path
from types import ModuleType

sys.dont_write_bytecode = True  # writes nothing, not even a bytecode cache for its sibling
_HERE = str(Path(__file__).resolve().parent)
if _HERE not in sys.path:  # `python -I` leaves the script directory off the path
    sys.path.append(_HERE)
import nested_manifest_git as g  # noqa: E402
import nested_manifest_version as mv  # noqa: E402
from nested_manifest_git import Refusal  # noqa: E402

PINNED_VERSION = "0.176.1"
HELPERS = "qor/scripts/governance_helpers.py"
CLASSES = "qor/scripts/version_applicability.py"
BACKENDS = "qor/scripts/version_backends.py"
PINNED_SHA256 = {
    HELPERS: "2bcf5b816e321ec5feddd7b005409d4467bcfe07682fd0a00452ad5040a7147c",
    CLASSES: "64782f68e5ff43c137cdb72fb66445601c006553be774d6426d073dbcde515ac",
    BACKENDS: "ca6eb4d1c28b2997da94817ab8f4b04d2117904150bdd07c93f63def567e4dbb",
}
MANIFEST_PATTERNS = {"pyproject.toml": "_TOML_RE", "Cargo.toml": "_TOML_RE", "package.json": "_JSON_RE"}
_PATTERN_FLAGS = {"_TOML_RE": ("MULTILINE",), "_JSON_RE": ()}
NOT_APPLICABLE = "non-release governance cycle; no version bump expected"


class _PinnedSource(importlib.abc.InspectLoader):
    """Loads a module from source text already in hand; no file or cache lookup."""

    def __init__(self, source: str) -> None:
        self._source = source

    def get_source(self, fullname: str) -> str:
        return self._source

    def is_package(self, fullname: str) -> bool:
        return False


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


def load_helpers(source: str) -> ModuleType:
    """Execute exactly ``source`` as a private module (not in sys.modules)."""
    loader = _PinnedSource(source)
    spec = importlib.util.spec_from_loader("failsafe_pinned_governance_helpers", loader)
    module = importlib.util.module_from_spec(spec)
    loader.exec_module(module)
    return module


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


def _is_re_attribute(node: ast.AST, attribute: str) -> bool:
    return (isinstance(node, ast.Attribute) and node.attr == attribute
            and isinstance(node.value, ast.Name) and node.value.id == "re")


def _pattern(tree: ast.Module, name: str) -> re.Pattern:
    """Compile ``name`` from its literal, only if its call shape is exactly the pinned one."""
    flags = _PATTERN_FLAGS[name]
    calls = [node.value for node in tree.body if isinstance(node, ast.Assign) and len(node.targets) == 1
             and isinstance(node.targets[0], ast.Name) and node.targets[0].id == name]
    call = calls[0] if len(calls) == 1 else None
    shape = (isinstance(call, ast.Call) and _is_re_attribute(call.func, "compile") and not call.keywords
             and len(call.args) == 1 + len(flags) and isinstance(call.args[0], ast.Constant)
             and isinstance(call.args[0].value, str)
             and all(_is_re_attribute(arg, flag) for arg, flag in zip(call.args[1:], flags)))
    if not shape:
        expected = "".join(f", re.{flag}" for flag in flags)
        raise Refusal(f"{name} is not defined once as re.compile(<string literal>{expected})")
    value = 0
    for flag in flags:
        value |= getattr(re, flag)
    return re.compile(call.args[0].value, value)


@dataclass(frozen=True)
class Frozen:
    helpers: ModuleType
    release: frozenset[str]
    non_release: frozenset[str]
    patterns: dict[str, re.Pattern]


def frozen_from_sources(helpers: str, classes: str, backends: str) -> Frozen:
    """Build the frozen semantics from pinned source text; only ``helpers`` is executed."""
    class_tree, backend_tree = ast.parse(classes), ast.parse(backends)
    patterns = {manifest: _pattern(backend_tree, name) for manifest, name in MANIFEST_PATTERNS.items()}
    return Frozen(load_helpers(helpers), _literal_frozenset(class_tree, "RELEASE_CLASSES"),
                  _literal_frozenset(class_tree, "NON_RELEASE_CLASSES"), patterns)


def frozen() -> Frozen:
    return frozen_from_sources(read_pinned(HELPERS), read_pinned(CLASSES), read_pinned(BACKENDS))


def current_version(text: str, pattern: re.Pattern) -> tuple[int, int, int]:
    """The manifest version, only if ``pattern`` matches exactly once."""
    matches = list(pattern.finditer(text))
    if len(matches) != 1:
        raise Refusal(f"the manifest has {len(matches)} version matches; exactly one is required")
    major, minor, patch = (int(group) for group in matches[0].groups())
    return major, minor, patch


def release_tags(repo_root: Path, helpers: ModuleType) -> tuple[list[str], tuple[int, int, int]]:
    """The local ``v*`` tags and the pinned ``_highest_tag``; refuse when none parses."""
    tags = g.tag_names(repo_root)
    highest = helpers._highest_tag(tags)
    if highest is None:
        raise Refusal(f"no parseable vX.Y.Z tag among {len(tags)} local v* tags (run git fetch --tags origin)")
    return tags, highest


def _version(value) -> str:
    return f"v{value[0]}.{value[1]}.{value[2]}"


def _result(fz: Frozen, change_class: str, target, highest, tags: list[str], extra: dict) -> dict:
    ok = target is None or target > highest
    reason = NOT_APPLICABLE
    if target is not None:
        reason = f"target {_version(target)} " + ("> " if ok else "<= ") + f"current highest {_version(highest)}"
    name = next((tag for tag in tags if highest is not None and fz.helpers._highest_tag([tag]) == highest), None)
    return {"ok": ok, "classification": "version-not-applicable" if target is None else "release",
            "change_class": change_class, "target": list(target) if target else None,
            "current_highest": list(highest) if highest else None, "reason": reason,
            **extra, "tag_count": len(tags), "highest_tag": name}


_DECLARATION = re.compile(r"^\*\*change_class\*\*:", re.MULTILINE)


def declared_class(text: str, fz: Frozen) -> str:
    """The class of the plan's single declaration, matched once by the pinned regex."""
    declarations = len(_DECLARATION.findall(text))
    matches = list(fz.helpers._CHANGE_CLASS_RE.finditer(text))
    if declarations != 1 or len(matches) != 1:
        raise Refusal(f"the plan needs exactly one canonical **change_class** declaration "
                      f"({declarations} declarations, {len(matches)} canonical)")
    return matches[0].group(1)


def verdict(plan: Path, repo_root: Path, manifest: str, fz: Frozen) -> dict:
    """The frozen verdict for ``plan`` with ``manifest`` read at HEAD."""
    raw = plan.read_bytes()
    change_class = declared_class(g.decode(raw, str(plan)), fz)
    extra = {"manifest": manifest, "blob": None, "head": None, "plan_sha256": hashlib.sha256(raw).hexdigest()}
    if change_class in fz.non_release:
        tags = g.tag_names(repo_root)
        return _result(fz, change_class, None, fz.helpers._highest_tag(tags), tags, extra)
    if change_class not in fz.release:
        raise Refusal(f"{change_class!r} is not a change class the frozen validator accepts")
    fmt = g.check_repository(repo_root)
    extra["head"] = g.head_commit(repo_root)
    extra["blob"], text = g.manifest_blob(repo_root, fmt, extra["head"], manifest, fz.patterns)
    name = manifest.rsplit("/", 1)[-1]
    current = current_version(text, fz.patterns[name])
    if mv.canonical_version(name, text) != "%d.%d.%d" % current:
        raise Refusal(f"the pattern match {current} is not the manifest's canonical root version")
    tags, highest = release_tags(repo_root, fz.helpers)
    return _result(fz, change_class, fz.helpers._compute_new(*current, change_class), highest, tags, extra)


def _run(args: argparse.Namespace) -> dict:
    fz = frozen()
    repo_root = Path(args.repo_root)
    if not repo_root.is_dir():
        raise Refusal(f"repository root {args.repo_root!r} is not a directory")
    return verdict(Path(args.plan), repo_root, args.manifest, fz)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--plan", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--repo-root", required=True)
    args = parser.parse_args(argv)
    try:
        result = _run(args)
    except (Refusal, OSError, ValueError, subprocess.SubprocessError) as exc:
        print(f"REFUSED: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(result))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
