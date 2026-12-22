const fs = require("fs"), path = require("path");
const root = process.argv[2], out = process.argv[3];
const { buildRuntime } = require(path.join(root, "scripts", "embedded-runtime", "build-runtime.cjs"));
const er = path.join(root, "scripts", "embedded-runtime");
(async () => {
  for (const target of ["win32-x64", "win32-arm64"]) {
    const t0 = Date.now();
    try {
      const r = await buildRuntime({ target, lock: JSON.parse(fs.readFileSync(path.join(er, "runtime-lock.json"), "utf8")),
        allowlistBytes: fs.readFileSync(path.join(er, "stdlib-allowlist.json")), apacheText: fs.readFileSync(path.join(er, "LICENSE-Apache-2.0.txt")),
        cacheDir: path.join(out, "cache"), outDir: path.join(out, "runtime-" + target), offline: false });
      const lock = JSON.parse(fs.readFileSync(path.join(er, "runtime-lock.json"), "utf8"));
      console.log(`[PASS] ${target} manifest ${r.manifestSha256} lockPin ${lock.targets[target].manifestSha256} equal=${r.manifestSha256 === lock.targets[target].manifestSha256} bytes ${r.bytes} ${((Date.now()-t0)/1000).toFixed(1)}s`);
    } catch (e) { console.log(`[FAIL] ${target} ${e.code || ""} ${e.message}`); }
  }
})();
