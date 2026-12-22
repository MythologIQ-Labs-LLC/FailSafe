// Razor measurement: physical lines per file; per top-level function: span, effective lines
// (non-blank, not comment-only), max control nesting (if/for/while/try/catch/else/switch/do blocks).
const fs = require("fs");
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  console.log(`${file}: ${lines.length} physical lines`);
  for (let i = 0; i < lines.length; i++) {
    const m = /^(?:async\s+)?function\s+(\w+)\s*\(/.exec(lines[i]);
    if (!m) continue;
    let depth = 0, j = i, started = false;
    const ctl = []; let maxNest = 0;
    for (; j < lines.length; j++) {
      const code = lines[j].replace(/\/\/.*$/, "").replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
      let last = 0;
      for (let k = 0; k < code.length; k++) {
        const ch = code[k];
        if (ch === "{") {
          depth++; started = true;
          ctl.push(/\b(if|for|while|try|catch|else|switch|do|finally)\b/.test(code.slice(last, k)));
          last = k + 1;
          maxNest = Math.max(maxNest, ctl.filter(Boolean).length);
        }
        if (ch === "}") { depth--; ctl.pop(); last = k + 1; }
      }
      if (/^\s*(if|for|while)\b.*\)\s*[^{;]*;?\s*$/.test(code) && !code.includes("{")) {
        maxNest = Math.max(maxNest, ctl.filter(Boolean).length + 1);
      }
      if (started && depth === 0) break;
    }
    const body = lines.slice(i, j + 1);
    const eff = body.filter((l) => l.trim() && !/^\s*(\/\/|\/\*|\*)/.test(l)).length;
    console.log(`  ${m[1]}: lines ${i + 1}-${j + 1} (span ${j - i + 1}, effective ${eff}, nesting~${maxNest})`);
    i = j;
  }
}
