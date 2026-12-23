# LEDGER-RECHAIN: MCP server schemas after PR #759 took main a5cbf1a9

This lane was built on PR #759's branch at `82f7db59`. That branch then merged main `a5cbf1a9` (#755), which had used the same ledger numbers, and moved its own entries (`issue-759/LEDGER-RECHAIN.md`). This lane merges the result, `753db93a`, with `git merge --no-ff`; its old head `6e44f704` stays an ancestor.

- The ledger up to #1211 is the one of `753db93a`, byte for byte. This lane's #1204 to #1206 are appended as #1212 to #1214 (+8). Only the number, Previous Hash and Chain Hash change; every old link was checked first.
- Reports, entry specs, gates and older index lines keep the numbers of their time: the plan written as #1204 is now #1212, the audit PASS #1205 is now #1213, the implementation record #1206 is now #1214. Where they name #1194 to #1204 as PR #759's entries, read them through that lane's table.
- The lane has no Shadow Genome entry. Its old tail is kept in `branch-local/META_LEDGER.md.appended`.
- Only `docs/GOVERNANCE_INDEX.md` and `docs/META_LEDGER.md` conflicted. The audited source is unchanged, so the PASS (#1213) still applies.

Checked on the merged tree (Linux, Node 22.24.0): `tsc` exit 0, ESLint 0 errors, 64 of 64 MCP client and parser tests, 110 of 110 script tests on docs, governance, feature index, ledger and runner, `verify-ledger` post-anchor clean. No person reviewed this. Not sealed.

## Per-entry table

| Lane number | New number | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|
| 1204 | 1212 | 3327b55d281faec75e5ff1c431eb6d3805b397a0a1f5aec5910895198f5687a2 | 7be574ab61916e079cca02a4d21bc83d5d228346cc650ec0dbf400494ed0e3e2 | e30f62642776048d8fcafc95a8c67a760f5ab6aa950acfcca416885c6aaf5ea8 | 8b5cf28b08789c5fabd3ffb83c827540c3622edc0b0ed3d9403212d7a31ab118 | da735e2e84d4491950f768b0c06863ed3fd79c1bc2200da5ce1693cce8996776 |
| 1205 | 1213 | e30f62642776048d8fcafc95a8c67a760f5ab6aa950acfcca416885c6aaf5ea8 | 8b5cf28b08789c5fabd3ffb83c827540c3622edc0b0ed3d9403212d7a31ab118 | 89f64d981f58a54564dfe6870557c5aaa4b5649dca9628291163f589e590e5ae | 1dd25fcbc6710941d54307d9b666cade25e9fe9bf438a7e31dd4f895b79c371f | 1b8de9785819463698cdff9f231aaaa8a36f89fb3234388a9e2da8fa1f928e32 |
| 1206 | 1214 | 89f64d981f58a54564dfe6870557c5aaa4b5649dca9628291163f589e590e5ae | 1dd25fcbc6710941d54307d9b666cade25e9fe9bf438a7e31dd4f895b79c371f | cc1d4883332717fbc17aeb0cf7c5f9bacff1fc01ae66339584f68c9103ac9e28 | 7a70a9ac07922fcbca08655eb6889c0f609c828a4ec24a231c3b37c9333e7cbd | 77ef0326dc7f4dbeea5dd67eca46457d0eff147e2f4939949fbce8e1c122259a |
