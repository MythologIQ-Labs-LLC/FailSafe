"""#528 T19 (b) lane (backup create through a planted link; draft PR #771), merge of main 93b1ee9b (PR #770, #695
glob 15.0.7): re-append this lane's META_LEDGER entries (#1297-#1302, branch-local) and Shadow Genome Failure Entry
(#454, branch-local) after main's last entries (#1302, SG #454), renumbered +6 (#1303-#1308) and +1 (#455). Same rule
and code as issue-695/glob/rechain695g.py (itself issue-528-b224/rechain528.py, issue-695-ws/rechain695-r2.py,
rechain695.py and issue-502/shadow/rechain502b.py); inputs changed: merge base 0debfad1, pre-merge lane head 98743db1,
main 93b1ee9b, shifts +6 and +1. The shifts are constants and the script refuses to run if the files imply others.

Ledger: header number, Previous Hash and Chain Hash change; Content Hash and all other text unchanged. Each old link is
verified with the installed qor.scripts.ledger_hash.chain_hash before re-chaining, starting from the base's tail seal.
Shadow Genome: the header number and every in-entry branch-local citation `Entry #N` (ledger, #1297-#1302, +6),
`SG #N` and `Failure Entry #N` (Shadow Genome, #454, +1) are remapped in ONE regex pass from the old numbers. Bare
`#N` is NOT remapped (precedent rule). Run from the worktree root during the merge, after taking main's two files.
Writes the tables to the path given as argv[1]."""
import re
import sys
import subprocess
from qor.scripts import ledger_hash

BASE, PRE, MAIN = '0debfad1', '98743db1', '93b1ee9b'
LED_SHIFT, SG_SHIFT = 6, 1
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
sg, sg_nl = read('docs/SHADOW_GENOME.md')
assert led == show(MAIN, 'docs/META_LEDGER.md') and sg == show(MAIN, 'docs/SHADOW_GENOME.md'), 'take main first'
assert led.startswith(show(BASE, 'docs/META_LEDGER.md')) and sg.startswith(show(BASE, 'docs/SHADOW_GENOME.md'))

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

last_sg = int(re.findall(r'^## Failure Entry #(\d+)', sg, re.M)[-1])
sparts = re.split(r'(?m)^(?=## Failure Entry #)', tail('docs/SHADOW_GENOME.md'))
solds = [int(re.match(r'## Failure Entry #(\d+)', p).group(1)) for p in sparts[1:]]
assert solds == list(range(solds[0], solds[0] + len(solds))) and solds[0] + SG_SHIFT == last_sg + 1, (solds[:2], last_sg)
smap = {o: o + SG_SHIFT for o in solds}
# Longest alternatives first: "Failure Entry #" must win over "Entry #".
CITE = re.compile(r'(Failure Entry #|SG #|Entry #)(\d+)(?!\d)')
cites, sout = [], sparts[0]
for p, old in zip(sparts[1:], solds):
    head_len = len(f'## Failure Entry #{old}')

    def remap(m, old=old, head_len=head_len):
        form, n = m.group(1), int(m.group(2))
        table = lmap if form == 'Entry #' else smap
        if n not in table:
            return m.group(0)
        new = form + str(table[n])
        if m.start() >= head_len:  # the header itself is counted in the entry table, not as a citation
            context = m.string[max(0, m.start() - 24):m.start()].replace('\n', ' ').replace('|', '/').replace('`', "'")
            cites.append((old, smap[old], context.strip(), m.group(0), new))
        return new
    sout += CITE.sub(remap, p)
    rows.append(('SHADOW_GENOME', old, smap[old], '', '', '', '', ''))
sout.encode('ascii')

open('docs/META_LEDGER.md', 'wb').write((led + out).replace('\n', led_nl).encode('utf-8'))
open('docs/SHADOW_GENOME.md', 'wb').write((sg + sout).replace('\n', sg_nl).encode('utf-8'))

nled = sum(1 for c in cites if c[3].startswith('Entry'))
lines = ['### Remapped Shadow Genome citations', '',
         f'{len(cites)} citations: {nled} branch-local ledger numbers (+{LED_SHIFT}) and {len(cites) - nled} branch-local '
         f'Shadow Genome numbers (+{SG_SHIFT}).', '',
         '| Old SG # | New SG # | Preceding text | Old text | New text |', '|---|---|---|---|---|']
lines += [f'| {a} | {b} | {c} | `{d}` | `{e}` |' for a, b, c, d, e in cites]
lines += ['', '### Per-entry table', '',
          '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |',
          '|---|---|---|---|---|---|---|---|']
lines += ['| ' + ' | '.join(str(x) for x in r) + ' |' for r in rows]
open(sys.argv[1], 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print(len(olds), 'ledger entries', olds[0], '->', lmap[olds[0]], '...', olds[-1], '->', lmap[olds[-1]], 'head', prev)
print(len(solds), 'Shadow Genome entries', solds[0], '->', smap[solds[0]], '...', solds[-1], '->', smap[solds[-1]])
print(len(cites), 'citations,', nled, 'ledger')
