# Third-Party Notices

FailSafe is licensed under the Apache License, Version 2.0 (`LICENSE`). Platform-targeted
FailSafe packages built with the embedded governance runtime (`runtime/`, issue #463) also
contain the components below. Each one's own license text ships with it. The texts of the
libraries that a component brings along ship in `runtime/licenses/compiled-in/`; see "Libraries
inside the components".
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

## Libraries inside the components

The texts below ship in `runtime/licenses/compiled-in/` of the targets named. The list was made
from the build description of python-build-standalone, the SBOM of the rpds-py wheels, the Rust
standard library's own list of crates, the files in the wheels, and the names found in the binaries.

| Library | Inside | Targets | License | Text |
|---|---|---|---|---|
| bzip2 | CPython | all | bzip2-1.0.6 | `bzip2.txt` |
| xz (liblzma) | CPython | all | 0BSD | `xz-liblzma.txt` |
| mpdecimal | CPython | all | BSD-2-Clause | `mpdecimal.txt` |
| zlib | CPython | Windows, Linux | Zlib | `zlib.txt` |
| OpenSSL | CPython | Linux, macOS | Apache-2.0 | `Apache-2.0.txt` |
| expat | CPython | Linux, macOS | MIT | `expat.txt` |
| libffi | CPython | Linux, macOS | MIT | `libffi.txt` |
| libuuid | CPython | Linux, macOS | BSD-3-Clause | `libuuid.txt` |
| SQLite | CPython | Linux, macOS | public domain | `sqlite.txt` |
| libedit | CPython | Linux | BSD-3-Clause | `libedit.txt` |
| ncurses | CPython | Linux | X11 | `ncurses.txt` |
| Code that CPython's own sources incorporate | CPython | all | various | `cpython-incorporated-software.rst`, `cpython-source-notices.txt` |
| rpds, archery | rpds-py | all | MIT | `rpds.txt`, `archery.txt` |
| pyo3, pyo3-ffi, libc, once_cell, smallvec, triomphe | rpds-py | all | Apache-2.0 | `Apache-2.0.txt` |
| Rust standard library, with hashbrown, rustc-demangle, addr2line, gimli, object, miniz_oxide and adler2 | rpds-py | all | Apache-2.0 | `Apache-2.0.txt` |
| Unicode data tables | CPython, rpds-py | all | Unicode-3.0 | `Unicode-3.0.txt` |
| compiler-builtins | rpds-py | all | MIT and Apache-2.0 WITH LLVM-exception | `rust-compiler-builtins.txt` |
| memchr | rpds-py | all | MIT | `memchr.txt` |
| libgcc_s of GCC 12.4.0 | rpds-py | Alpine | GPL-3.0-or-later WITH GCC-exception-3.1 | `GPL-3.0.txt`, `GCC-runtime-library-exception-3.1.txt` |
| libyaml | PyYAML | all but win32-arm64 | MIT | `libyaml.txt` |

"Linux" means the four Linux targets, Alpine included. macOS uses the system's own zlib, libedit
and ncurses. Where a Rust library offers MIT or Apache-2.0, it is used here under Apache-2.0. Not
every Rust library named is in every binary.

All of these are compiled into another file, except libgcc_s. The rpds-py wheels for Alpine carry
it as a file of its own, `rpds_py.libs/libgcc_s-*.so.1`, which names GCC 12.4.0 as its compiler.
The source of that version is at https://gcc.gnu.org, release tag `releases/gcc-12.4.0`.

Small routines that a C compiler adds to a program are not listed. A library that leaves no name in
a binary, and is in none of the sources above, can be missing from this list. The C sources of
CPython were searched for notices of others; the sources of the other libraries were not.

## Qortara Logic

Qortara Logic is separately licensed by MythologIQ Labs, LLC. It is not bundled with FailSafe.
