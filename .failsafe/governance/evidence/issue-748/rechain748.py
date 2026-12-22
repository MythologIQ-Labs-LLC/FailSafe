"""#748 (merge of main 12666aee: #753 (#502 unit A)): re-append this lane's META_LEDGER entries (#1153-#1156) after
main's last entry (#1160), renumbered +8. Same rule and ledger code as issue-723/rechain723-r4.py (round 4), with the
inputs changed: merge base d06c666b, pre-merge lane head 17dd9e47, main 12666aee. Ledger: header number, Previous Hash
and Chain Hash change; Content Hash and all other text unchanged. This lane appended no Shadow Genome entry since the
merge base (asserted below), so main's SHADOW_GENOME is taken unchanged and the Shadow Genome pass of the round-4
script has nothing to remap. Run from the worktree root during the merge, after taking main's META_LEDGER. Writes the
per-entry table to the path given as argv[1]."""
import re
import sys
import subprocess
from qor.scripts import ledger_hash

BASE, PRE, MAIN = 'd06c666b', '17dd9e47', '12666aee'
LED_SHIFT = 8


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
sg, _ = read('docs/SHADOW_GENOME.md')
assert led == show(MAIN, 'docs/META_LEDGER.md') and sg == show(MAIN, 'docs/SHADOW_GENOME.md'), 'take main first'
assert led.startswith(show(BASE, 'docs/META_LEDGER.md')), 'main ledger is not base plus an appended tail'
assert tail('docs/SHADOW_GENOME.md') == '', 'lane appended Shadow Genome entries; the round-4 SG pass is required'

HASH = r'`([0-9a-f]{64})`'
last_n = int(re.findall(r'^### Entry #(\d+):', led, re.M)[-1])
prev = re.findall(r'\*\*Chain Hash \(Merkle seal\)\*\*: ' + HASH, led)[-1]
parts = re.split(r'(?m)^(?=### Entry #)', tail('docs/META_LEDGER.md'))
olds = [int(re.match(r'### Entry #(\d+):', p).group(1)) for p in parts[1:]]
assert olds == list(range(olds[0], olds[0] + len(olds))) and olds[0] + LED_SHIFT == last_n + 1, (olds[:2], last_n)
lmap = {o: o + LED_SHIFT for o in olds}
rows, out, old_link = [], parts[0], None
for p, old in zip(parts[1:], olds):
    one = lambda label: re.findall(r'\*\*' + label + r'\*\*: ' + HASH, p)
    content, old_prev, old_chain = one('Content Hash'), one('Previous Hash'), one(r'Chain Hash \(Merkle seal\)')
    assert len(content) == len(old_prev) == len(old_chain) == 1, old
    content, old_prev, old_chain = content[0], old_prev[0], old_chain[0]
    assert ledger_hash.chain_hash(content, old_prev) == old_chain, old
    assert old_link is None or old_link == old_prev, old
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
