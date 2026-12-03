"""plan-v610-463 (merge of main 938ed119): re-append this cycle's branch-local META_LEDGER entries (#976-#978) and Shadow Genome
Failure Entries (#337-#338) after main's last entries, renumbered, with Previous/Chain Hash recomputed.
Writes LEDGER-RECHAIN.md. Run from the pr731 worktree root after merging main."""
import re
from qor.scripts import ledger_hash

E = '.failsafe/governance/evidence/issue-463/'
led_tail = open(E + 'branch-local/META_LEDGER.md.appended', encoding='utf-8').read()
sg_tail = open(E + 'branch-local/SHADOW_GENOME.md.appended', encoding='utf-8').read()
led = open('docs/META_LEDGER.md', 'rb').read().decode('utf-8').replace('\r\n', '\n')
sg = open('docs/SHADOW_GENOME.md', 'rb').read().decode('utf-8').replace('\r\n', '\n')

last_n = int(re.findall(r'^### Entry #(\d+):', led, re.M)[-1])
prev = re.findall(r'\*\*Chain Hash \(Merkle seal\)\*\*: `([0-9a-f]{64})`', led)[-1]
rows, lmap = [], {}
n = last_n
parts = re.split(r'(?m)^(?=### Entry #)', led_tail)
out = parts[0]
for p in parts[1:]:
    old = int(re.match(r'### Entry #(\d+):', p).group(1))
    content = re.search(r'\*\*Content Hash\*\*: `([0-9a-f]{64})`', p).group(1)
    old_prev = re.search(r'\*\*Previous Hash\*\*: `([0-9a-f]{64})`', p).group(1)
    old_chain = re.search(r'\*\*Chain Hash \(Merkle seal\)\*\*: `([0-9a-f]{64})`', p).group(1)
    assert ledger_hash.chain_hash(content, old_prev) == old_chain, old
    n += 1
    chain = ledger_hash.chain_hash(content, prev)
    p = p.replace(f'### Entry #{old}:', f'### Entry #{n}:', 1)
    p = p.replace(f'**Previous Hash**: `{old_prev}`', f'**Previous Hash**: `{prev}`', 1)
    p = p.replace(f'**Chain Hash (Merkle seal)**: `{old_chain}`', f'**Chain Hash (Merkle seal)**: `{chain}`', 1)
    rows.append(('META_LEDGER', old, n, old_prev, prev, old_chain, chain, content))
    lmap[old] = n
    prev = chain
    out += p
led_new = led + out
out.encode('ascii')

last_sg = int(re.findall(r'^## Failure Entry #(\d+)', sg, re.M)[-1])
sparts = re.split(r'(?m)^(?=## Failure Entry #)', sg_tail)
sout = sparts[0]
m = last_sg
for p in sparts[1:]:
    old = int(re.match(r'## Failure Entry #(\d+)', p).group(1))
    m += 1
    p = p.replace(f'## Failure Entry #{old}', f'## Failure Entry #{m}', 1)
    for a, b in lmap.items():
        p = re.sub(rf'(?<![0-9])#{a}(?![0-9])', f'#{b}', p)
        p = re.sub(rf'(Entry\s+){a}(?![0-9])', rf'\g<1>{b}', p)
    rows.append(('SHADOW_GENOME', old, m, '', '', '', '', ''))
    sout += p
sg_new = sg + sout

open('docs/META_LEDGER.md', 'wb').write(led_new.replace('\n', '\r\n').encode('utf-8'))
open('docs/SHADOW_GENOME.md', 'wb').write(sg_new.replace('\n', '\r\n').encode('utf-8'))
lines = ['# LEDGER-RECHAIN: plan-v610-463 (merge of main 938ed119)', '',
         "Branch-local entries recorded before the merge of main `938ed119` were re-appended after main's last entries (META_LEDGER #1009, SHADOW_GENOME Failure Entry #351). Report Content Hash and Decision text unchanged; only the header number and Previous/Chain Hash lines changed (ledger); Shadow Genome entries changed only their number and cited ledger numbers. Originals: `branch-local/*.appended`.", '',
         '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |', '|---|---|---|---|---|---|---|---|']
for r in rows:
    lines.append('| ' + ' | '.join(str(x) for x in r) + ' |')
open(E + 'LEDGER-RECHAIN.md', 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print('\n'.join(lines[5:]))
