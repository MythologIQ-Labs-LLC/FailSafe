"""Reconstruct the #731 modular candidate from the decoded payload (comment 7248882566) into an
isolated output dir, using the original test file bytes, and verify every output sha256."""
import gzip, hashlib, json, os, sys
stage, original_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
data = json.loads(gzip.decompress(open(os.path.join(stage, 'payload.gz'), 'rb').read()).decode('utf-8'))
print('keys', sorted(data.keys()))
original = open(original_path, 'rb').read().decode('utf-8')
files = dict(data.get('files', {}))
header_end = data.get('headerEnd')
for s in data.get('split', data.get('splits', [])):
    he = s.get('headerEnd', header_end)
    files[s['path']] = original[:he].rstrip() + "\n\n" + original[s['start']:s['end']].lstrip() + "\n"
bad = 0
for p, want in sorted(data['sha256'].items()):
    got = hashlib.sha256(files[p].encode('utf-8')).hexdigest() if p in files else None
    ok = got == want
    bad += not ok
    print('OK ' if ok else 'BAD', p, len(files.get(p, '')), want[:12])
    if p in files and ok:
        dst = os.path.join(out, p)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        open(dst, 'wb').write(files[p].encode('utf-8'))
extra = set(files) - set(data['sha256'])
print('unhashed extra', sorted(extra))
sys.exit(1 if bad or extra else 0)
