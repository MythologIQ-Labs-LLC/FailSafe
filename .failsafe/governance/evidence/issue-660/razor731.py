"""Razor-only edits (plan-731 iteration 2, audit V1): replace the two nested ternaries in the
verified candidate with table lookups, writing to out-razor/; prints old and new sha256."""
import hashlib, os, shutil, sys
stage = sys.argv[1]
src, dst = os.path.join(stage, 'out'), os.path.join(stage, 'out-razor')
if os.path.exists(dst):
    shutil.rmtree(dst)
shutil.copytree(src, dst)


def edit(rel, pairs):
    p = os.path.join(dst, rel)
    s = open(p, encoding='utf-8', newline='').read()
    old = hashlib.sha256(s.encode('utf-8')).hexdigest()
    for a, b in pairs:
        assert s.count(a) == 1, (rel, a[:60])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8', newline='').write(s)
    print(rel, old, hashlib.sha256(s.encode('utf-8')).hexdigest())


edit('FailSafe/extension/scripts/lib/g4/record-io.cjs', [
    ('function syncDirectory(dir) {',
     '/** Directory-fsync error codes that mean "unsupported here", per platform; every other code is a real failure. */\n'
     'const UNSUPPORTED_DIR_FSYNC = Object.freeze({ win32: ["EISDIR", "EINVAL", "EPERM", "EACCES", "ENOTSUP"], darwin: ["EINVAL", "ENOTSUP"] });\n\n'
     'function syncDirectory(dir) {'),
    ('    const unsupported = process.platform === "win32"\n'
     '      ? ["EISDIR", "EINVAL", "EPERM", "EACCES", "ENOTSUP"]\n'
     '      : process.platform === "darwin"\n'
     '        ? ["EINVAL", "ENOTSUP"]\n'
     '        : [];\n',
     '    const unsupported = UNSUPPORTED_DIR_FSYNC[process.platform] || [];\n'),
])
edit('FailSafe/extension/src/test/scripts/g4TsaOwnership.test.cjs', [
    ('for (const level of ["stage", "lock", "parent"]) {',
     '/** How many directories above the owned stage each substitution level replaces. */\n'
     'const LEVEL_DEPTH = Object.freeze({ stage: 0, lock: 1, parent: 2 });\n'
     'const ancestor = (dir, n) => (n === 0 ? dir : ancestor(path.dirname(dir), n - 1));\n\n'
     'for (const level of ["stage", "lock", "parent"]) {'),
    ('        target = level === "stage" ? stage : level === "lock" ? path.dirname(stage) : path.dirname(path.dirname(stage));\n',
     '        target = ancestor(stage, LEVEL_DEPTH[level]);\n'),
])
