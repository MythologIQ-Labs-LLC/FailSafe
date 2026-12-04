"""#463 PR-2 (merge of main 33d3d2f6, #736): re-append this branch's META_LEDGER entries (#1056-#1112) and Shadow Genome
Failure Entries (#383-#410) after main's last entries (#1069, SG #386), renumbered +14 and +4 (plan iteration 26, C7
step (iii)).

Ledger: header number, Previous Hash and Chain Hash change; Content Hash, Target and Decision text are unchanged.
Previous/Chain are recomputed with the installed qor.scripts.ledger_hash.chain_hash from main's #1069 seal.
Shadow Genome: header number, every cited branch-local ledger number (#1056-#1112, any `#N` form, +14) and every
cited branch-local Shadow Genome number (`SG #N` and in-body `Failure Entry #N`, #383-#410, +4) are remapped in ONE
regex pass from the old numbers, so the overlapping old and new ranges cannot double-shift. Numbers outside those
ranges (main's #1056-#1069 and SG #383-#386 as cited by main, SG #381, issue and PR numbers) are left unchanged.

Inputs come from git, not from copies: the merge base (ad94b9dd), the pre-merge branch head (bb318f9b) and main
(33d3d2f6), whose ledger and Shadow Genome must be what the working tree holds when this runs. Run from the worktree
root during the merge, after taking main's two files. Writes LEDGER-RECHAIN-R3.md (tables only; the narrative
sections are appended by hand)."""
import re
import subprocess
from qor.scripts import ledger_hash

E = '.failsafe/governance/evidence/issue-463/'
BASE, PRE, MAIN = 'ad94b9dd', 'bb318f9b', '33d3d2f6'
LED_SHIFT, SG_SHIFT = 14, 4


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

last_sg = int(re.findall(r'^## Failure Entry #(\d+)', sg, re.M)[-1])
sparts = re.split(r'(?m)^(?=## Failure Entry #)', tail('docs/SHADOW_GENOME.md'))
solds = [int(re.match(r'## Failure Entry #(\d+)', p).group(1)) for p in sparts[1:]]
assert solds == list(range(solds[0], solds[0] + len(solds))) and solds[0] + SG_SHIFT == last_sg + 1, (solds[:2], last_sg)
smap = {o: o + SG_SHIFT for o in solds}
CITE = re.compile(r'(Failure Entry #|SG #|#)(\d+)(?!\d)')
cites, sout = [], sparts[0]
for p, old in zip(sparts[1:], solds):
    head_len = len(f'## Failure Entry #{old}')

    def remap(m, old=old, head_len=head_len):
        form, n = m.group(1), int(m.group(2))
        table = lmap if form == '#' else smap
        if n not in table:
            return m.group(0)
        new = form + str(table[n])
        if m.start() >= head_len:  # the header itself is counted in the entry table, not as a citation
            context = m.string[max(0, m.start() - 24):m.start()].replace('\n', ' ').replace('|', '/').replace('`', "'")
            cites.append((old, smap[old], context.strip(), m.group(0), new))
        return new
    sout += CITE.sub(remap, p)
    rows.append(('SHADOW_GENOME', old, smap[old], '', '', '', '', ''))

open('docs/META_LEDGER.md', 'wb').write((led + out).replace('\n', led_nl).encode('utf-8'))
open('docs/SHADOW_GENOME.md', 'wb').write((sg + sout).replace('\n', sg_nl).encode('utf-8'))

nled = sum(1 for c in cites if not c[3].startswith(('SG', 'Failure')))
lines = [f'# LEDGER-RECHAIN round 3: plan-v610-463-pr2-embedded-consumption (merge of main {MAIN})', '',
         '## Remapped Shadow Genome citations', '',
         f'{len(cites)} citations: {nled} branch-local ledger numbers (+{LED_SHIFT}) and {len(cites) - nled} branch-local '
         f'Shadow Genome numbers (+{SG_SHIFT}).', '',
         '| Old SG # | New SG # | Preceding text | Old text | New text |', '|---|---|---|---|---|']
lines += [f'| {a} | {b} | {c} | `{d}` | `{e}` |' for a, b, c, d, e in cites]
lines += ['', '## Per-entry table', '',
          '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |',
          '|---|---|---|---|---|---|---|---|']
lines += ['| ' + ' | '.join(str(x) for x in r) + ' |' for r in rows]
open(E + 'LEDGER-RECHAIN-R3.md', 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print(len(olds), 'ledger entries', olds[0], '->', lmap[olds[0]], '...', olds[-1], '->', lmap[olds[-1]], 'head', prev)
print(len(solds), 'Shadow Genome entries', solds[0], '->', smap[solds[0]], '...', solds[-1], '->', smap[solds[-1]])
print(len(cites), 'citations,', nled, 'ledger')
