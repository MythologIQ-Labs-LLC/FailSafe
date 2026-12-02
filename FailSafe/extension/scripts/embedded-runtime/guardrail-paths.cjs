"use strict";
/**
 * #463 PR-1 (LD9): mirror of `.github/workflows/vsix-proprietary-guardrails.yml`
 * PROHIBITED_PATTERNS (lines 57-62), evaluated as that workflow does: `grep -i`
 * basic regular expressions over every VSIX path, so `.` matches any character.
 * Paths are evaluated in the VSIX form `extension/runtime/...`.
 */

const PROHIBITED_PATTERNS = Object.freeze(["proprietary/", "internal/", "private/", ".env", ".vsce-token", ".ovsx-token"]);

/** grep basic regex: only `.` is special in these six patterns. */
function toRegExp(pattern) {
  const body = pattern.split("").map((c) => (c === "." ? "." : c.replace(/[\\^$*+?()[\]{}|/]/g, "\\$&"))).join("");
  return new RegExp(body, "i");
}

const COMPILED = PROHIBITED_PATTERNS.map((p) => ({ pattern: p, re: toRegExp(p) }));

/** The patterns a VSIX path matches (empty when it is allowed). */
function prohibitedMatches(vsixPath) {
  return COMPILED.filter((c) => c.re.test(vsixPath)).map((c) => c.pattern);
}

/** Runtime-relative path -> VSIX path form. */
const vsixForm = (runtimeRel) => `extension/runtime/${runtimeRel}`;

module.exports = { PROHIBITED_PATTERNS, prohibitedMatches, vsixForm };
