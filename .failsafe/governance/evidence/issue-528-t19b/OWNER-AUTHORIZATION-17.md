# Owner authorization 17 (2026-12-23)

Verbatim owner message:

> yes open the T19(b) lane, track review under #528

## Scope as recorded by the coordinator

1. Open a governed lane for #528 RiskStore T19 (b). A read-only diagnosis found that on Windows, `riskDocument.ts` `writeFresh()` relies on `O_CREAT|O_EXCL` with `O_NOFOLLOW ?? 0` (O_NOFOLLOW is undefined on Windows). That open follows a planted dangling symlink and creates an empty file at the link's target, outside `.failsafe/risks/`. The lane follows the full workflow: plan, independent audit, red-first implementation (T19 (b) already fails), independent seal, push, and a draft PR. Merging still needs the owner's GO.
2. A read-only review of the sibling file-creation sites that may share the Windows gap, tracked under #528 (no new issue).
3. Not authorized: changes to `.github/workflows` (running T19 (b) on Windows CI would need separate approval), audit or seal oversight overrides, release, tag, publication, or a version bump.
