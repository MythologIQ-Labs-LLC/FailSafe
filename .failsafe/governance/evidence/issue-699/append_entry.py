"""Append one META_LEDGER entry for the #699 cycle on fix/699-ssdf-governance-emit.

Uses the frozen qor-logic 0.176.1 renderer and hash primitives
(ledger_emit.render, _tail_chain_hash, ledger_hash.content_hash, chain_hash,
assert_sealable_text). Append-only: the tail must be the highest-numbered entry,
its chain hash must equal --expect-previous, and after the write the old file
must be a byte prefix of the new one. Without --write it only prints the
computed hashes.

Usage: python append_entry.py --ledger docs/META_LEDGER.md --report <file> \
           --spec <spec.json> --expect-previous <hex> [--write]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

from qor.scripts import ledger_hash
from qor.scripts.ledger_emit import LedgerEntry, render, _tail_chain_hash
from qor.scripts.ledger_hash import assert_sealable_text, chain_hash

HEAD = re.compile(r"^### Entry #(\d+):", re.MULTILINE)


def build(spec: dict, text: str, report: Path, expect_previous: str) -> tuple[bytes, dict]:
    numbers = [int(n) for n in HEAD.findall(text)]
    if numbers[-1] != max(numbers) or numbers[-1] + 1 != spec["number"]:
        raise SystemExit(f"tail is #{numbers[-1]} (max #{max(numbers)}); spec expects #{spec['number']}")
    entry = LedgerEntry(number=spec["number"], title=spec["title"], fields=spec["fields"], body=spec["body"])
    assert_sealable_text(entry.title, label="title")
    assert_sealable_text(entry.body, label="body")
    for key, value in entry.fields.items():
        assert_sealable_text(f"{key}: {value}", label="field")
    content = ledger_hash.content_hash(report)
    previous = _tail_chain_hash(text)
    if previous != expect_previous:
        raise SystemExit(f"tail chain hash {previous} is not the expected {expect_previous}")
    chain = chain_hash(content, previous)
    rendered = render(entry, content=content, previous=previous, chain=chain)
    if "\r" in rendered:
        raise SystemExit("rendered entry already holds a carriage return")
    block = ("\n" + rendered).replace("\n", "\r\n").encode("ascii")
    return block, {"number": entry.number, "content": content, "previous": previous, "chain": chain}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ledger", type=Path, required=True)
    ap.add_argument("--report", type=Path, required=True)
    ap.add_argument("--spec", type=Path, required=True)
    ap.add_argument("--expect-previous", required=True)
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    raw = args.ledger.read_bytes()
    if not raw.endswith(b"\r\n\r\n---\r\n"):
        raise SystemExit("ledger does not end with the CRLF separator")
    spec = json.loads(args.spec.read_text(encoding="utf-8"))
    block, info = build(spec, raw.decode("utf-8"), args.report, args.expect_previous)
    print(json.dumps(info))
    if args.write:
        with args.ledger.open("ab") as fh:
            fh.write(block)
        after = args.ledger.read_bytes()
        if after[: len(raw)] != raw or after[len(raw):] != block:
            raise SystemExit("post-write check failed: existing bytes changed")
        print(json.dumps({"old_sha256": hashlib.sha256(raw).hexdigest(),
                          "new_sha256": hashlib.sha256(after).hexdigest()}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
