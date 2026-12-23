"""#592 Node 22 toolchain lane: re-append this lane's META_LEDGER entries (#1153-#1156, branch-local) after main's
last entry (#1193, main 63bbd5cf), renumbered +41 (#1194-#1197). Ledger code of issue-695-ws/rechain695-r2.py
(itself issue-502/shadow/rechain502b.py and issue-748/rechain748-r2.py); inputs changed: merge base d06c666b,
pre-merge lane head d3d7c1ce, main 63bbd5cf, ledger shift +41. The lane added no Shadow Genome entry (its
SHADOW_GENOME.md blob at d3d7c1ce equals the merge base's, 584fb032), so the Shadow Genome half of the precedent
script is replaced by an assertion that the lane has no Shadow Genome tail. The shift is a constant and the script
refuses to run if the files imply another.

Ledger: header number, Previous Hash and Chain Hash change; Content Hash and all other text unchanged. Each old link
is verified with the installed qor.scripts.ledger_hash.chain_hash before re-chaining, starting from the merge base's
tail seal. Run from the worktree root during the merge, after taking main's META_LEDGER. Writes the table to the path
given as argv[1]."""
import re
import sys
import subprocess
from qor.scripts import ledger_hash

BASE, PRE, MAIN = 'd06c666b', 'd3d7c1ce', '63bbd5cf'
LED_SHIFT = 41
HASH = r'`([0-9a-f]{64})`'


def show(rev, path):
    return subprocess.check_output(['git', 'show', f'{rev}:{path}']).decode('utf-8').replace('\r\n', '\n')


def read(path):
    raw = open(path, 'rb').read()
    return raw.decode('utf-8').replace('\r\n', '\n'), ('\r\n' if b'\r\n' in raw else '\n')


def tail(path):
    base, pre = show(BASE, path), show(PRE, path)
    assert pre.startswith(base), path
    return pre[len(base):]


led, led_nl = read('docs/META_LEDGER.md')
assert led == show(MAIN, 'docs/META_LEDGER.md'), 'take main first'
assert led.startswith(show(BASE, 'docs/META_LEDGER.md'))
assert tail('docs/SHADOW_GENOME.md') == '', 'lane has a Shadow Genome tail; use the full precedent script'

last_n = int(re.findall(r'^### Entry #(\d+):', led, re.M)[-1])
prev = re.findall(r'\*\*Chain Hash \(Merkle seal\)\*\*: ' + HASH, led)[-1]
base_seal = re.findall(r'\*\*Chain Hash \(Merkle seal\)\*\*: ' + HASH, show(BASE, 'docs/META_LEDGER.md'))[-1]
parts = re.split(r'(?m)^(?=### Entry #)', tail('docs/META_LEDGER.md'))
assert parts[0] == chr(10), 'unexpected text before the first branch entry'
olds = [int(re.match(r'### Entry #(\d+):', p).group(1)) for p in parts[1:]]
assert olds == list(range(olds[0], olds[0] + len(olds))) and olds[0] + LED_SHIFT == last_n + 1, (olds[:2], last_n)
lmap = {o: o + LED_SHIFT for o in olds}
rows, out, old_link = [], parts[0], base_seal
for p, old in zip(parts[1:], olds):
    one = lambda label: re.findall(r'\*\*' + label + r'\*\*: ' + HASH, p)
    content, old_prev, old_chain = one('Content Hash'), one('Previous Hash'), one(r'Chain Hash \(Merkle seal\)')
    assert len(content) == len(old_prev) == len(old_chain) == 1, old
    content, old_prev, old_chain = content[0], old_prev[0], old_chain[0]
    assert ledger_hash.chain_hash(content, old_prev) == old_chain, old
    assert old_link == old_prev, old
    old_link = old_chain
    chain = ledger_hash.chain_hash(content, prev)
    q = p.replace(f'### Entry #{old}:', f'### Entry #{lmap[old]}:', 1)
    q = q.replace(f'**Previous Hash**: `{old_prev}`', f'**Previous Hash**: `{prev}`', 1)
    q = q.replace(f'**Chain Hash (Merkle seal)**: `{old_chain}`', f'**Chain Hash (Merkle seal)**: `{chain}`', 1)
    rows.append(('META_LEDGER', old, lmap[old], old_prev, prev, old_chain, chain, content))
    prev = chain
    out += q
out.encode('ascii')

open('docs/META_LEDGER.md', 'wb').write((led + out).replace('\n', led_nl).encode('utf-8'))

lines = ['### Per-entry table', '',
         '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |',
         '|---|---|---|---|---|---|---|---|']
lines += ['| ' + ' | '.join(str(x) for x in r) + ' |' for r in rows]
open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print(len(olds), 'ledger entries', olds[0], '->', lmap[olds[0]], '...', olds[-1], '->', lmap[olds[-1]], 'head', prev)
