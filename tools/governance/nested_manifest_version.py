"""#701: the canonical root version of a manifest, for version_applicability_nested.py.

The frozen patterns count ``version`` lines anywhere in the file. A JSON object
with a repeated key, or a version that sits outside the manifest's root table,
can give one pattern match that is not the version a manifest reader sees. This
module parses the manifest with the standard library (``json``, ``tomllib``),
refuses repeated JSON keys at any depth and the non-JSON constants ``NaN`` and
``Infinity`` (``tomllib`` already refuses repeated TOML keys), refuses a root or
table on the path that is not an object or table, and returns the root version string: ``version`` of the root object
in ``package.json``, ``[project]`` in ``pyproject.toml``, ``[package]`` in
``Cargo.toml``. Standard library only; never imports ``qor``.
"""
from __future__ import annotations

import json
import tomllib

from nested_manifest_git import Refusal

ROOT_TABLE = {"package.json": (), "pyproject.toml": ("project",), "Cargo.toml": ("package",)}


def _unique_keys(pairs: list) -> dict:
    keys = [key for key, _ in pairs]
    repeated = sorted({key for key in keys if keys.count(key) > 1})
    if repeated:
        raise Refusal(f"the manifest repeats the key(s) {repeated}")
    return dict(pairs)


def _no_constant(name: str):
    raise Refusal(f"the manifest holds the non-JSON constant {name}")


def _parse(name: str, text: str):
    try:
        if name == "package.json":
            return json.loads(text, object_pairs_hook=_unique_keys, parse_constant=_no_constant)
        return tomllib.loads(text)
    except (ValueError, RecursionError) as exc:  # JSONDecodeError and TOMLDecodeError are ValueErrors
        raise Refusal(f"the manifest does not parse as {name} ({exc})") from exc


def canonical_version(name: str, text: str) -> str:
    """The manifest's root version string; refuse when it is absent or not a string."""
    table = _parse(name, text)
    for key in ROOT_TABLE[name]:
        table = table.get(key) if isinstance(table, dict) else None
    version = table.get("version") if isinstance(table, dict) else None
    if not isinstance(version, str):
        where = ".".join(ROOT_TABLE[name]) or "root object"
        raise Refusal(f"the manifest has no string version in its {where}")
    return version
