"""Re-append a lane's META_LEDGER entries after main's last entry when main moved first.

Ledger code of issue-592/rechain592.py with the inputs as arguments: merge base,
pre-merge lane head, main. Header number, Previous Hash and Chain Hash change;
Content Hash and all other text stay, including the numbers that text quotes. Each
old link is verified with qor.scripts.ledger_hash.chain_hash first. The lane's new
Shadow Genome entries keep their numbers (main added none) and only their ledger
citations are remapped. The lane's old tail is kept byte for byte.

Usage, from the worktree root during the merge:
  python rechain759.py <merge base> <lane head> <main> <evidence dir> <table.md>
"""
import re
import subprocess
import sys
from pathlib import Path

from qor.scripts import ledger_hash

LEDGER, GENOME = "docs/META_LEDGER.md", "docs/SHADOW_GENOME.md"
HASH = r"`([0-9a-f]{64})`"
CHAIN = r"\*\*Chain Hash \(Merkle seal\)\*\*: " + HASH


def show(rev, path):
    return subprocess.check_output(["git", "show", f"{rev}:{path}"]).decode("utf-8")


def tail_of(base, lane, path):
    old, new = show(base, path), show(lane, path)
    assert new.startswith(old), f"{path}: the lane changed text that was already there"
    return new[len(old):]


def field(part, label):
    found = re.findall(r"\*\*" + label + r"\*\*: " + HASH, part)
    assert len(found) == 1, label
    return found[0]


def rechain(tail, main_ledger, base_seal):
    parts = re.split(r"(?m)^(?=### Entry #)", tail)
    assert parts[0] == "\n", "unexpected text before the first lane entry"
    olds = [int(re.match(r"### Entry #(\d+):", p).group(1)) for p in parts[1:]]
    assert olds == list(range(olds[0], olds[0] + len(olds)))
    first_new = int(re.findall(r"(?m)^### Entry #(\d+):", main_ledger)[-1]) + 1
    shift, link, prev = first_new - olds[0], base_seal, re.findall(CHAIN, main_ledger)[-1]
    out, rows = parts[0], []
    for part, old in zip(parts[1:], olds):
        content, was = field(part, "Content Hash"), field(part, "Previous Hash")
        seal = field(part, r"Chain Hash \(Merkle seal\)")
        assert was == link and ledger_hash.chain_hash(content, was) == seal, old
        link, chain = seal, ledger_hash.chain_hash(content, prev)
        for a, b in ((f"### Entry #{old}:", f"### Entry #{old + shift}:"),
                     (f"**Previous Hash**: `{was}`", f"**Previous Hash**: `{prev}`"),
                     (f"**Chain Hash (Merkle seal)**: `{seal}`", f"**Chain Hash (Merkle seal)**: `{chain}`")):
            assert part.count(a) == 1, (old, a)
            part = part.replace(a, b)
        rows.append((old, old + shift, was, prev, seal, chain, content))
        out, prev = out + part, chain
    return out, rows, shift


def main():
    base, lane, main_rev, evidence, table = sys.argv[1:6]
    main_ledger = show(main_rev, LEDGER)
    base_ledger = show(base, LEDGER)
    assert main_ledger.startswith(base_ledger)
    old_tail = tail_of(base, lane, LEDGER)
    tail, rows, shift = rechain(old_tail, main_ledger, re.findall(CHAIN, base_ledger)[-1])
    tail.encode("ascii")
    assert show(main_rev, GENOME) == show(base, GENOME), "main added Shadow Genome entries"
    numbers = {row[0] for row in rows}
    genome = re.sub(r"#(\d{4})\b", lambda m: f"#{int(m[1]) + shift}" if int(m[1]) in numbers else m[0],
                    tail_of(base, lane, GENOME))
    keep = Path(evidence) / "branch-local"
    keep.mkdir(exist_ok=True)
    (keep / "META_LEDGER.md.appended").write_bytes(old_tail.encode("utf-8"))
    Path(LEDGER).write_bytes((main_ledger + tail).encode("utf-8"))
    Path(GENOME).write_bytes((show(main_rev, GENOME) + genome).encode("utf-8"))
    head = "| Lane number | New number | Old Previous | New Previous | Old Chain | New Chain | Content Hash |"
    lines = [head, "|---" * 7 + "|"] + ["| " + " | ".join(map(str, r)) + " |" for r in rows]
    Path(table).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(len(rows), "entries", rows[0][0], "->", rows[0][1], "...", rows[-1][0], "->", rows[-1][1], "tip", rows[-1][5])


if __name__ == "__main__":
    main()
