"""#699: source binding for the non-release SSDF emitter (standard library only).

ssdf_governance_emit.py executes this file from its source bytes. It is never
imported by name or loaded from a bytecode cache, and it is not registered in
``sys.modules``. It therefore defines no dataclass and nothing else that looks
its own module up: only ``Refusal``, constants and functions. Every git call
goes through the emitter's runner, passed in as ``run``.

The SSDF line is computed from committed changes only. These checks refuse
unless HEAD, the base and the committed plan equal their pins and nothing is
pending outside the cycle's own records: its evidence directory, its session's
gate directory and the seven governance docs files that seal commits touch.
"""
from __future__ import annotations

import hashlib
import re
import subprocess
from pathlib import Path
from typing import Callable

Runner = Callable[..., subprocess.CompletedProcess]

ADMISSIBLE_FILES = frozenset({
    "docs/META_LEDGER.md", "docs/SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME.md",
    "docs/PROCESS_SHADOW_GENOME_UPSTREAM.md", "docs/SYSTEM_STATE.md", "docs/GOVERNANCE_INDEX.md",
    "docs/FEATURE_INDEX.md",
})
# Explicit ASCII classes: in Python, \d also matches non-ASCII digits.
_ISSUE = re.compile(r"[1-9][0-9]{0,5}")
_SESSION = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{4}-[0-9a-f]{6}")
_COMMIT = re.compile(r"[0-9a-f]{40}")
_SHA256 = re.compile(r"[0-9a-f]{64}")
_PLAN = re.compile(r"\.failsafe/governance/plans/plan-[A-Za-z0-9._-]+\.md")


class Refusal(Exception):
    """A condition under which no SSDF line may be emitted."""


def admissible_prefixes(issue: str, session: str) -> tuple[str, str]:
    """The cycle's evidence and gate directory prefixes, trailing slash included."""
    if not _ISSUE.fullmatch(issue):
        raise Refusal(f"--evidence-issue {issue!a} is not an issue number")
    if not _SESSION.fullmatch(session):
        raise Refusal(f"--session {session!a} is not a session id")
    return f".failsafe/governance/evidence/issue-{issue}/", f".qor/gates/{session}/"


def is_admissible(path: str, prefixes: tuple[str, str]) -> bool:
    return path in ADMISSIBLE_FILES or path.startswith(prefixes)


def check_head(run: Runner, repo_root: Path, expected: str) -> str:
    """Refuse unless HEAD is exactly the pinned 40-hex commit."""
    if not _COMMIT.fullmatch(expected):
        raise Refusal(f"--expect-head {expected!a} is not a 40-hex commit id")
    result = run(repo_root, "rev-parse", "--verify", "--quiet", "HEAD^{commit}")
    head = result.stdout.strip()
    if result.returncode != 0 or head != expected:
        raise Refusal(f"HEAD {head or '(unresolved)'} is not the pinned head {expected}")
    return head


def check_base(resolved: str, expected: str) -> None:
    """Refuse unless the resolved base is exactly the pinned 40-hex commit."""
    if not _COMMIT.fullmatch(expected) or expected != resolved:
        raise Refusal(f"base {resolved} is not the pinned base {expected!a}")


def check_plan(run: Runner, repo_root: Path, plan: str, expected_sha256: str) -> None:
    """Refuse unless the plan's committed blob at HEAD hashes to the pin."""
    if not _PLAN.fullmatch(plan) or ".." in plan:
        raise Refusal(f"--plan {plan!a} is not a plan file under .failsafe/governance/plans/")
    if not _SHA256.fullmatch(expected_sha256):
        raise Refusal(f"--expect-plan-sha256 {expected_sha256!a} is not a 64-hex digest")
    result = run(repo_root, "cat-file", "blob", f"HEAD:{plan}", text=False)
    if result.returncode != 0:
        raise Refusal(f"plan {plan} is not committed at HEAD")
    digest = hashlib.sha256(result.stdout).hexdigest()
    if digest != expected_sha256:
        raise Refusal(f"plan {plan} blob sha256 {digest} is not the pinned {expected_sha256}")


def pending_paths(run: Runner, repo_root: Path) -> list[str]:
    """Every staged, unstaged or untracked path; one path per record."""
    result = run(repo_root, "status", "--porcelain=v1", "-z", "--untracked-files=all", "--no-renames")
    if result.returncode != 0:
        raise Refusal(f"git status failed with exit {result.returncode}")
    records = [record for record in result.stdout.split("\0") if record]
    return [record[3:] for record in records]


def flagged_paths(run: Runner, repo_root: Path) -> list[str]:
    """Index entries marked skip-worktree (S) or assume-unchanged (lower-case tag)."""
    result = run(repo_root, "ls-files", "-v", "-z")
    if result.returncode != 0:
        raise Refusal(f"git ls-files failed with exit {result.returncode}")
    records = [record for record in result.stdout.split("\0") if record]
    return [record[2:] for record in records if record[0] == "S" or record[0].islower()]


def _named(paths: list[str]) -> str:
    return f"{len(paths)} path(s), first: {', '.join(sorted(paths)[:5])}"


def check_state(pending: list[str], flagged: list[str], prefixes: tuple[str, str]) -> None:
    """Refuse any flagged index entry, and any pending path outside the admissible set."""
    if flagged:
        raise Refusal(f"index entries carry skip-worktree or assume-unchanged flags: {_named(flagged)}")
    offending = [path for path in pending if not is_admissible(path, prefixes)]
    if offending:
        raise Refusal(f"pending changes outside the admissible set: {_named(offending)}")
