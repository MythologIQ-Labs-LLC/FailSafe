"""#463 PR-2 (merge of main ad94b9dd): re-append this branch's META_LEDGER entries (#1050-#1073) and Shadow Genome
Failure Entries (#382-#395) after main's last entries (#1055, SG #382), renumbered, Previous/Chain Hash recomputed.
Content Hash and Decision text unchanged. Cited branch ledger numbers and branch Shadow Genome cross-references inside
the re-appended Shadow Genome entries are remapped in a single pass (the old and new ranges overlap, so sequential
replacement would double-shift). Writes LEDGER-RECHAIN-R2.md. Run from the worktree root after taking main's ledger."""
import re
from qor.scripts import ledger_hash

E = '.failsafe/governance/evidence/issue-463/'
MAIN = 'ad94b9dd'
led_tail = open(E + 'branch-local-r2/META_LEDGER.md.appended', encoding='utf-8').read()
sg_tail = open(E + 'branch-local-r2/SHADOW_GENOME.md.appended', encoding='utf-8').read()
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
out.encode('ascii')
led_new = led + out

last_sg = int(re.findall(r'^## Failure Entry #(\d+)', sg, re.M)[-1])
sparts = re.split(r'(?m)^(?=## Failure Entry #)', sg_tail)
olds = [int(re.match(r'## Failure Entry #(\d+)', p).group(1)) for p in sparts[1:]]
smap = {o: last_sg + 1 + i for i, o in enumerate(olds)}
sout = sparts[0]
for p, old in zip(sparts[1:], olds):
    p = p.replace(f'## Failure Entry #{old}', f'## Failure Entry #{smap[old]}', 1)
    p = re.sub(r'(?<![0-9])#(\d+)(?![0-9])', lambda m: '#' + str(lmap.get(int(m.group(1)), int(m.group(1)))), p)
    p = re.sub(r'(SG #)(\d+)(?![0-9])', lambda m: m.group(1) + str(smap.get(int(m.group(2)), int(m.group(2)))), p)
    rows.append(('SHADOW_GENOME', old, smap[old], '', '', '', '', ''))
    sout += p
sg_new = sg + sout

open('docs/META_LEDGER.md', 'wb').write(led_new.replace('\n', '\r\n').encode('utf-8'))
open('docs/SHADOW_GENOME.md', 'wb').write(sg_new.replace('\n', '\r\n').encode('utf-8'))
lines = [f'# LEDGER-RECHAIN round 2: plan-v610-463-pr2-embedded-consumption (merge of main {MAIN})', '',
         f"Branch-local entries recorded after the merge base `d851947c` were re-appended after main's last entries, because #682 (merged as `{MAIN}`) added META_LEDGER #1050-#1055 and SHADOW_GENOME Failure Entry #382 to main. Report Content Hash and Decision text unchanged; only the header number and Previous/Chain Hash lines changed (ledger); Shadow Genome entries changed only their number, cited branch ledger numbers and cited branch Shadow Genome numbers (`SG #392` -> `SG #393` in the entry now numbered #394; `SG #381` is on main and unchanged). Numbers are remapped in one pass because the old and new ranges overlap. Round-2 inputs: `branch-local-r2/*.appended`; script: `rechain463-r2.py` (round 1 was `LEDGER-RECHAIN.md`).", '',
         '| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |', '|---|---|---|---|---|---|---|---|']
for r in rows:
    lines.append('| ' + ' | '.join(str(x) for x in r) + ' |')
open(E + 'LEDGER-RECHAIN-R2.md', 'w', encoding='utf-8', newline='\n').write('\n'.join(lines) + '\n')
print('\n'.join(lines[5:]))
