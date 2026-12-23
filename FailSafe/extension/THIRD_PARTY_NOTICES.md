# Third-Party Notices

FailSafe is licensed under the Apache License, Version 2.0 (`LICENSE`). Platform-targeted
FailSafe packages built with the embedded governance runtime (`runtime/`, issue #463) also
contain the components below. Each one's own license text ships with it. The texts of libraries
compiled into a component mostly do not yet; see "License texts not included yet".
`runtime/SBOM.cdx.json` lists every runtime file and the component that contributed it.

## Qor-logic 0.176.1 (MythologIQ Labs, LLC)

- Source: `qor_logic-0.176.1-py3-none-any.whl` from PyPI, sha256
  `dd6eec66ce54b3f13f19b6af2cd802b02dde1787142b2f81a27a7ba8ee5c0e31`. The upstream
  release, tag, wheel and checksums are unchanged.
- License within FailSafe: Apache-2.0, under the owner grant recorded at
  https://github.com/MythologIQ-Labs-LLC/FailSafe/issues/463#issuecomment-7175659083
  (2026-11-25). The grant states that the Qor-logic 0.176.1 implementation and assets
  are incorporated, modifiable and redistributable under Apache-2.0 within FailSafe.
- The upstream license file of that release is a Business Source License 1.1 text whose
  Licensed Work line reads "QorLogic 0.13.0". That name is a stale reference; the grant
  supersedes it for the copy embedded in FailSafe. The upstream text is preserved verbatim
  in the runtime as `qor_logic-0.176.1.dist-info/licenses/LICENSE.upstream-0.176.1-BSL-1.1.txt`,
  and the embedded `METADATA` declares `License-Expression: Apache-2.0`.
- Omitted from the embedded copy (owner decision, #463): `qor/scripts/configure_pypi_environment.py`,
  an upstream release helper that configures the upstream repository's PyPI environment.
  Its path matches the VSIX guardrail pattern `.env`; no other file in the package uses it.

## CPython 3.11.18 (Python Software Foundation)

- Source: python-build-standalone release `20261124` (https://github.com/astral-sh/python-build-standalone),
  `install_only_stripped` archives, digests pinned in `scripts/embedded-runtime/runtime-lock.json`.
- License: Python Software Foundation License Version 2 (PSF-2.0). The archive's license file
  ships unchanged as `runtime/LICENSE.txt` (Windows) or `runtime/lib/python3.11/LICENSE.txt`
  (Linux, macOS). On Windows it also holds the terms for bzip2 and the Microsoft runtime files.
- Only a reviewed subset of the standard library ships (`scripts/embedded-runtime/stdlib-allowlist.json`).

## Python packages

| Package | Version | License |
|---|---|---|
| jsonschema | 4.26.0 | MIT |
| referencing | 0.37.0 | MIT |
| rpds-py | 2026.9.1 | MIT |
| attrs | 26.1.0 | MIT |
| jsonschema-specifications | 2025.9.1 | MIT |
| typing_extensions | 4.16.0 | PSF-2.0 |
| PyYAML | 6.0.3 | MIT |

Each package's license file ships in its `*.dist-info` directory inside the runtime. On
win32-arm64, where PyYAML publishes no wheel, the pure-Python `yaml` package and its license
(`runtime/Lib/site-packages/yaml/LICENSE`) are taken from the PyYAML 6.0.3 source distribution.

## distlib 0.4.4 (Vinay Sajip)

- The Windows launchers `runtime/launchers/qor-logic.exe` and `qor-python.exe` begin with the
  distlib script-launcher stub (`t64.exe` or `t64-arm.exe`) from `distlib-0.4.4-py2.py3-none-any.whl`.
- License: Python Software Foundation License (PSF-2.0). It ships as
  `runtime/licenses/distlib-LICENSE.txt`.

## License texts not included yet

These texts are to be added before a release with this runtime (#463). The list holds what has
been found so far in the win32-x64, win32-arm64 and Linux x64 files and is not complete. The
files for the other five targets have not been read.

- Compiled into CPython on Windows: zlib, xz/liblzma, mpdecimal.
- Compiled into CPython on Linux x64: zlib, bzip2, xz/liblzma, libffi, expat, mpdecimal, OpenSSL,
  SQLite, libedit, ncurses, libuuid.
- Compiled into rpds-py: the Rust standard library and other Rust libraries. The SBOM in the
  rpds-py wheel lists only some of them.
- Compiled into PyYAML on win32-x64 and Linux x64: libyaml.

The property `failsafe:license-file` in `runtime/SBOM.cdx.json` says that the CPython license
file includes the notices of the bundled libraries. That is wrong, except for bzip2 on Windows,
and not corrected yet.

## Qortara Logic

Qortara Logic is separately licensed by MythologIQ Labs, LLC. It is not bundled with FailSafe.
