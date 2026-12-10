"""#701: git access for version_applicability_nested.py, with every refusal it can raise.

Every git call runs as ``git --no-replace-objects -c column.ui=never <args>``
with list-form argv, no shell, ``cwd`` set to the repository root and every
``GIT_*`` environment variable removed. Output is captured as bytes and
decoded as strict UTF-8.

``git cat-file`` does not check that the bytes it serves hash to the id asked
for, so a forged loose object or an alternate object store can supply other
bytes under a genuine id. Every object read here is hashed as
``<kind> <size>\\0<bytes>`` and compared with its id. The path walk parses the
verified tree bytes itself. Only the ``sha1`` object format is supported; the
residual is SHA-1 collision resistance.

Standard library only; never imports ``qor``. ``Refusal`` is defined here, once.
"""
from __future__ import annotations

import hashlib
import io
import os
import re
import stat
import subprocess
from pathlib import Path

SUPPORTED_FORMAT = "sha1"
_OID = re.compile(r"[0-9a-f]{40}")
_PATH = re.compile(r"[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*")
_DIRECTORY, _REGULAR_FILE = b"40000", b"100644"


class Refusal(Exception):
    """A condition under which no verdict may be given."""


def _environment() -> dict[str, str]:
    return {key: value for key, value in os.environ.items() if not key.upper().startswith("GIT_")}


def git(repo_root: Path, *args: str) -> bytes:
    """Run one git command in ``repo_root``; return stdout bytes; refuse on a non-zero exit."""
    result = subprocess.run(["git", "--no-replace-objects", "-c", "column.ui=never", *args],
                            cwd=str(repo_root), env=_environment(), capture_output=True,
                            shell=False, check=False)
    if result.returncode != 0:
        detail = result.stderr.decode("utf-8", "replace").strip()
        raise Refusal(f"git {' '.join(args)} exited {result.returncode}: {detail}")
    return result.stdout


def text(data: bytes) -> str:
    """Decode git output as strict UTF-8."""
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise Refusal(f"git output is not valid UTF-8 ({exc})") from exc


def _line(repo_root: Path, *args: str) -> str:
    return text(git(repo_root, *args)).rstrip("\r\n")


def check_repository(repo_root: Path) -> str:
    """Refuse unless the repository can be read faithfully; return its object format."""
    top = _line(repo_root, "rev-parse", "--show-toplevel")
    try:
        same = os.path.samefile(top, repo_root)
    except OSError as exc:
        raise Refusal(f"cannot compare {repo_root} with the repository top level {top} ({exc})") from exc
    if not same:
        raise Refusal(f"{repo_root} is not the repository top level ({top})")
    if _line(repo_root, "rev-parse", "--is-shallow-repository") != "false":
        raise Refusal("the repository is a shallow clone")
    if git(repo_root, "for-each-ref", "refs/replace"):
        raise Refusal("the repository has refs/replace entries")
    grafts = Path(repo_root) / _line(repo_root, "rev-parse", "--git-path", "info/grafts")
    if grafts.exists():
        raise Refusal(f"the repository has a grafts file ({grafts})")
    fmt = _line(repo_root, "rev-parse", "--show-object-format")
    if fmt != SUPPORTED_FORMAT:
        raise Refusal(f"object format {fmt!r} is not supported ({SUPPORTED_FORMAT} only)")
    return fmt


def verified(repo_root: Path, fmt: str, kind: str, oid: str) -> bytes:
    """The bytes of object ``oid``, only if they hash to ``oid`` under ``fmt``."""
    data = git(repo_root, "cat-file", kind, oid)
    digest = hashlib.new(fmt, kind.encode("ascii") + b" %d\0" % len(data) + data).hexdigest()
    if digest != oid:
        raise Refusal(f"hash mismatch {kind} {oid} -> {digest}")
    return data


def head_commit(repo_root: Path) -> str:
    """Resolve HEAD once to a commit id; every later call names this id."""
    commit = _line(repo_root, "rev-parse", "--verify", "--quiet", "HEAD^{commit}")
    if not _OID.fullmatch(commit):
        raise Refusal(f"HEAD does not resolve to a 40-hex commit id ({commit!r})")
    return commit


def _entry(tree: bytes, name: str, want: bytes) -> str:
    """The id of entry ``name`` in raw tree bytes, refusing unless its mode is ``want``."""
    key, pos = name.encode("ascii"), 0
    while pos < len(tree):
        space = tree.find(b" ", pos)
        nul = tree.find(b"\0", space + 1) if space >= 0 else -1
        if nul < 0 or nul + 21 > len(tree):
            raise Refusal("malformed tree")
        if tree[space + 1:nul] == key:
            mode = tree[pos:space]
            if mode != want:
                raise Refusal(f"{name!r} has mode {mode.decode('ascii', 'replace')}, not {want.decode()}")
            return tree[nul + 1:nul + 21].hex()
        pos = nul + 21
    raise Refusal(f"{name!r} not found in the tree")


def decode(data: bytes, path: str) -> str:
    """Strict UTF-8 with universal newlines, as the frozen ``Path.read_text`` decodes."""
    try:
        return io.TextIOWrapper(io.BytesIO(data), encoding="utf-8", newline=None).read()
    except UnicodeDecodeError as exc:
        raise Refusal(f"{path} is not valid UTF-8 ({exc})") from exc


def manifest_blob(repo_root: Path, fmt: str, commit: str, path: str, names) -> tuple[str, str]:
    """(blob id, text) of ``path`` at ``commit``, walked through verified objects."""
    parts = path.split("/")
    if not _PATH.fullmatch(path) or {".", ".."} & set(parts) or parts[-1] not in names:
        raise Refusal(f"manifest path {path!r} is not a plain relative path to a known manifest file")
    header = verified(repo_root, fmt, "commit", commit).split(b"\n", 1)[0]
    oid = header[5:].decode("ascii", "replace")
    if not header.startswith(b"tree ") or not _OID.fullmatch(oid):
        raise Refusal(f"commit {commit} does not begin with a tree line")
    for index, part in enumerate(parts):
        want = _REGULAR_FILE if index == len(parts) - 1 else _DIRECTORY
        oid = _entry(verified(repo_root, fmt, "tree", oid), part, want)
    data = verified(repo_root, fmt, "blob", oid)
    worktree_identity(repo_root, path, data, commit)
    return oid, decode(data, path)


def _is_link(info: os.stat_result) -> bool:
    reparse = getattr(info, "st_file_attributes", 0) & getattr(stat, "FILE_ATTRIBUTE_REPARSE_POINT", 0)
    return stat.S_ISLNK(info.st_mode) or bool(reparse)


def worktree_identity(repo_root: Path, path: str, blob: bytes, commit: str) -> None:
    """Refuse unless the working copy of ``path`` is ``blob`` or its exact CRLF image.

    Reads the file directly; runs no git command, filter or hook. Every component
    below ``repo_root`` must be a plain directory or, last, a regular file.
    """
    parts, current = path.split("/"), Path(repo_root)
    for index, part in enumerate(parts):
        current = current / part
        shown = "/".join(parts[:index + 1])
        try:
            info = os.lstat(current)
        except OSError as exc:
            raise Refusal(f"{path} in the working tree differs from commit {commit}: {exc}") from exc
        kind_ok = stat.S_ISREG(info.st_mode) if index == len(parts) - 1 else stat.S_ISDIR(info.st_mode)
        if _is_link(info) or not kind_ok:
            what = "is a link or reparse point" if _is_link(info) else "has the wrong file type"
            raise Refusal(f"{path} in the working tree differs from commit {commit}: {shown!r} {what}")
    data = current.read_bytes()
    if data != blob and (b"\r" in blob or data != blob.replace(b"\n", b"\r\n")):
        raise Refusal(f"{path} in the working tree differs from commit {commit}")


def tag_names(repo_root: Path) -> list[str]:
    """The frozen ``_list_tags`` listing, run through ``git()``."""
    listing = text(git(repo_root, "tag", "--list", "v*"))
    return [tag.strip() for tag in listing.splitlines() if tag.strip()]
