"use strict";
/**
 * #463 PR-1 (LD7, LD11): `runtime/launchers/` contents.
 *
 * Windows: the pinned distlib stub (CreateProcessW, no shell), then the shebang
 * `#!<launcher_dir>\..\python.exe -I -B`, then a deterministic stored zip holding __main__.py.
 * POSIX: sh scripts that clear every PYTHON* variable, export the isolation values and exec
 * `bin/python3.11 -I -B`. Never a .cmd or .bat (cmd.exe re-parses arguments).
 */

const crypto = require("crypto");
const zlib = require("zlib");

const ISOLATION = Object.freeze({ PYTHONSAFEPATH: "1", PYTHONNOUSERSITE: "1", PYTHONDONTWRITEBYTECODE: "1", PYTHONIOENCODING: "utf-8" });

const PY_ENV = [
  "import os, runpy, sys",
  "for _k in [k for k in os.environ if k.upper().startswith('PYTHON')]:",
  "    del os.environ[_k]",
  `os.environ.update(${JSON.stringify(ISOLATION)})`,
].join("\n");

const MAIN_QOR_LOGIC = `${PY_ENV}\nsys.argv[0] = 'qor-logic'\nrunpy.run_module('qor.cli', run_name='__main__', alter_sys=True)\n`;

const MAIN_QOR_PYTHON = `${PY_ENV}
_a = sys.argv[1:]
if not _a:
    import code
    code.interact()
elif _a[0] == '-c':
    sys.argv = ['-c'] + _a[2:]
    exec(compile(_a[1], '<string>', 'exec'), {'__name__': '__main__'})
elif _a[0] == '-m':
    sys.argv = [_a[1]] + _a[2:]
    runpy.run_module(_a[1], run_name='__main__', alter_sys=True)
else:
    sys.argv = _a
    runpy.run_path(_a[0], run_name='__main__')
`;

const SH_PREAMBLE = [
  "#!/bin/sh",
  'root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd -P) || exit 1',
  "for v in $(env | sed -n 's/^\\(PYTHON[A-Za-z0-9_]*\\)=.*/\\1/p'); do unset \"$v\"; done",
  ...Object.entries(ISOLATION).map(([k, v]) => `${k}=${v}; export ${k}`),
].join("\n");

const SH_QOR_LOGIC = `${SH_PREAMBLE}\nexec "$root/bin/python3.11" -I -B -m qor.cli "$@"\n`;
const SH_QOR_PYTHON = `${SH_PREAMBLE}\nexec "$root/bin/python3.11" -I -B "$@"\n`;

/** Every launcher source held as a constant; the lock pins each sha256 (LD18). */
const SOURCES = Object.freeze({
  "win/qor-logic/__main__.py": MAIN_QOR_LOGIC,
  "win/qor-python/__main__.py": MAIN_QOR_PYTHON,
  "posix/qor-logic": SH_QOR_LOGIC,
  "posix/qor-python": SH_QOR_PYTHON,
});

function sourceDigests() {
  return Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k, crypto.createHash("sha256").update(v, "utf8").digest("hex")]));
}

const DOS_TIME = 0;          // 00:00:00
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1980-01-01

/** Deterministic stored zip: fixed order, method 0, 1980-01-01, no extra fields. */
function storeZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const { name, data, mode = 0o644 } of entries) {
    const n = Buffer.from(name, "utf8");
    const crc = zlib.crc32(data) >>> 0;
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12); local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(0x031e, 4); central.writeUInt16LE(20, 6);
    central.writeUInt16LE(DOS_TIME, 12); central.writeUInt16LE(DOS_DATE, 14); central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(n.length, 28);
    central.writeUInt32LE(((0o100000 | mode) << 16) >>> 0, 38); central.writeUInt32LE(offset, 42);
    locals.push(local, n, data);
    centrals.push(central, n);
    offset += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

function windowsLauncher(stub, mainSource) {
  const shebang = Buffer.from("#!<launcher_dir>\\..\\python.exe -I -B\r\n", "utf8");
  return Buffer.concat([stub, shebang, storeZip([{ name: "__main__.py", data: Buffer.from(mainSource, "utf8") }])]);
}

/** Launcher entries for a target family; `stub` is required for Windows. */
function launcherEntries(family, stub) {
  if (family === "windows") {
    if (!stub) throw new Error("embedded-runtime-launcher-stub-missing");
    return [
      { path: "launchers/qor-logic.exe", data: windowsLauncher(stub, MAIN_QOR_LOGIC), mode: 0o755 },
      { path: "launchers/qor-python.exe", data: windowsLauncher(stub, MAIN_QOR_PYTHON), mode: 0o755 },
    ];
  }
  return [
    { path: "launchers/qor-logic", data: Buffer.from(SH_QOR_LOGIC, "utf8"), mode: 0o755 },
    { path: "launchers/qor-python", data: Buffer.from(SH_QOR_PYTHON, "utf8"), mode: 0o755 },
  ];
}

module.exports = { ISOLATION, SOURCES, sourceDigests, storeZip, launcherEntries };
