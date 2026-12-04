"""Re-derive META_LEDGER #1087 Content Hash after the iteration-14 report redaction
and re-chain #1087..#1098 (branch-local, unpushed). Only Content Hash (#1087),
Previous Hash and Chain Hash lines change; Decision text and every other
Content Hash are unchanged. Prints old/new rows for REDACTION-PR2-iter14.md."""
import hashlib, re
from qor.scripts import ledger_hash

LEDGER = "docs/META_LEDGER.md"
REPORT = ".failsafe/governance/evidence/issue-463/AUDIT-PR2-PLAN-iter14.md"
FIRST, LAST = 1087, 1098
HASH_RE = r"\*\*{label}\*\*: `([a-f0-9]{{64}})`"

raw = open(LEDGER, "rb").read()
assert b"\r\n" not in raw
text = raw.decode("utf-8")
starts = [(int(m.group(1)), m.start()) for m in re.finditer(r"^### Entry #(\d+):", text, re.M)]
bounds = {n: (s, starts[i + 1][1] if i + 1 < len(starts) else len(text)) for i, (n, s) in enumerate(starts)}


def field(block, label):
    return re.search(HASH_RE.format(label=re.escape(label)), block).group(1)


def put(block, label, value):
    pattern = HASH_RE.format(label=re.escape(label))
    return re.sub(pattern, lambda m: m.group(0).replace(m.group(1), value), block, count=1)


new_content_1087 = hashlib.sha256(open(REPORT, "rb").read().replace(b"\r\n", b"\n")).hexdigest()
prev = field(text[slice(*bounds[FIRST - 1])], "Chain Hash (Merkle seal)")
rows, pieces, cursor = [], [], bounds[FIRST][0]
pieces.append(text[:cursor])
for n in range(FIRST, LAST + 1):
    block = text[slice(*bounds[n])]
    old = {k: field(block, k) for k in ("Content Hash", "Previous Hash", "Chain Hash (Merkle seal)")}
    content = new_content_1087 if n == FIRST else old["Content Hash"]
    chain = ledger_hash.chain_hash(content, prev)
    assert ledger_hash.chain_hash(old["Content Hash"], old["Previous Hash"]) == old["Chain Hash (Merkle seal)"]
    block = put(put(put(block, "Content Hash", content), "Previous Hash", prev), "Chain Hash (Merkle seal)", chain)
    rows.append((n, old["Content Hash"], content, old["Previous Hash"], prev, old["Chain Hash (Merkle seal)"], chain))
    pieces.append(block)
    prev = chain
pieces.append(text[bounds[LAST][1]:])
open(LEDGER, "wb").write("".join(pieces).encode("utf-8"))
for r in rows:
    print("| " + " | ".join(str(x) for x in r) + " |")
