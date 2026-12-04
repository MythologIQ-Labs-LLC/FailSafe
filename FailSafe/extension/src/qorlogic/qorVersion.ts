/**
 * #463 PR-2 (LD4, V11): numeric version comparison, moved unchanged from the
 * deleted QorLogicPackageInstaller. A string comparison would rank "0.176.1"
 * below "0.31.1"; this compares segment by segment as numbers.
 */

export function normalizeVersion(version: string): number[] {
  const numericPart = version.split('-')[0];
  return numericPart.split('.').map((p) => {
    const n = parseInt(p, 10);
    return Number.isFinite(n) ? n : 0;
  });
}

export function compareVersions(a: string, b: string): number {
  const left = normalizeVersion(a);
  const right = normalizeVersion(b);
  const len = Math.max(left.length, right.length);
  for (let i = 0; i < len; i += 1) {
    const li = left[i] ?? 0;
    const ri = right[i] ?? 0;
    if (li > ri) return 1;
    if (li < ri) return -1;
  }
  return 0;
}
