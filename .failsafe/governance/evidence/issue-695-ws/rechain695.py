"""#695 ws lane (minimatch 11.0.10 and ws 8.23.4 cycles; merge of main 12666aee, after #753 #502 unit A): re-append
this branch's META_LEDGER entries (#1153-#1163) and Shadow Genome Failure Entry (#421) after main's last entries
(#1160, SG #422), renumbered +8 and +2 (plan-695 iteration 3 Phase 1 step 3 and Q4). Copied from
.failsafe/governance/evidence/issue-502/shadow/rechain502b.py
with only the docstring, the evidence folder and the pre-merge revision changed (merge base d06c666b, main 12666aee
and both shifts, +8 and +2, are the same as there); the logic is unchanged.

Ledger: header number, Previous Hash and Chain Hash change; Content Hash, Target and Decision text are unchanged.
Previous/Chain are recomputed with the installed qor.scripts.ledger_hash.chain_hash from main's #1160 seal.
Shadow Genome: the header number and every in-entry branch-local citation in the forms `Entry #N` (ledger,
#1153-#1163, +8), `SG #N` and `Failure Entry #N` (Shadow Genome, #421, +2) are remapped in ONE regex pass
from the old numbers, so the overlapping old and new ranges cannot double-shift. Bare `#N` is NOT remapped
(precedent rule), so it keeps its original text.

Inputs come from git, not from copies: the merge base (d06c666b), the pre-merge branch head (0c961460) and main
(12666aee), whose ledger and Shadow Genome must be what the working tree holds when this runs. Run from the worktree
root during the merge, after taking main's two files. Writes the two tables to rechain695-tables.generated, which
was pasted into LEDGER-RECHAIN.md (narrative sections written by hand) and then deleted."""
import re
import subprocess
from qor.scripts import ledger_hash

E = '.failsafe/governance/evidence/issue-695-ws/'
BASE, PRE, MAIN = 'd06c666b', '0c961460', '12666aee'
LED_SHIFT, SG_SHIFT = 8, 2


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

HASH = r'`([0-9a-f]{64})`'
last_n = int(re.findall(r'^### Entry #(\d+):', led, re.M)[-1])
prev = re.findall(r'\*\*Chain Hash \(Merkle seal\)\*\*: ' + HASH, led)[-1]
parts = re.split(r'(?m)^(?=### Entry #)', tail('docs/META_LEDGER.md'))
assert parts[0] == chr(10), 'unexpected text before the first branch entry (the base ends with ---, the tail opens with one blank line)'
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
lines = ['## Remapped Shadow Genome citations', '',
         f'{len(cites)} citations: {nled} branch-local ledger numbers (+{LED_SHIFT}) and {len(cites) - nled} branch-local '
         f'Shadow Genome numbers (+{SG_SHIFT}).', '',
         '| Old SG # | New SG # | Preceding text | Old text | New text |', '|---|---|---|---|---|']
lines += [f'| {a} | {b} | {c} | `{d}` | `{e}` |' for a, b, c, d, e in cites]
lines += ['', '## Per-entry table', '',
          '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |',
          '|---|---|---|---|---|---|---|---|']
lines += ['| ' + ' | '.join(str(x) for x in r) + ' |' for r in rows]
open(E + 'rechain695-tables.generated', 'w', encoding='ascii', newline='\n').write('\n'.join(lines) + '\n')
print(len(olds), 'ledger entries', olds[0], '->', lmap[olds[0]], '...', olds[-1], '->', lmap[olds[-1]], 'head', prev)
print(len(solds), 'Shadow Genome entries', solds[0], '->', smap[solds[0]], '...', solds[-1], '->', smap[solds[-1]])
print(len(cites), 'citations,', nled, 'ledger')
