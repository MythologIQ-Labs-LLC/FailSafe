import { afterEach, beforeEach } from "mocha";
import { strict as assert } from "assert";
import { spawn, spawnSync } from "child_process";
import * as fs from "fs";
import * as http from "http";
import type { AddressInfo } from "net";
import * as os from "os";
import * as path from "path";

/** The script v4.3.0 through v6.0.13 installed, byte for byte. */
export const releasedHook = (port: number, backup: string | null): string => [
  '#!/bin/sh',
  '# FailSafe Pre-Commit Guard — thin client querying commit-check endpoint',
  `FAILSAFE_PORT="${port}"`,
  'TOKEN_FILE="$(git rev-parse --git-dir)/failsafe-hook-token"',
  '',
  'if [ ! -f "$TOKEN_FILE" ]; then',
  '  exit 0',
  'fi',
  '',
  'TOKEN=$(cat "$TOKEN_FILE")',
  'response=$(curl -sf --max-time 2 \\',
  '  -H "X-FailSafe-Token: $TOKEN" \\',
  '  "http://127.0.0.1:${FAILSAFE_PORT}/api/v1/governance/commit-check" 2>/dev/null)',
  '',
  'if [ $? -ne 0 ]; then',
  '  exit 0',
  'fi',
  '',
  'allow=$(echo "$response" | grep -o \'"allow":true\')',
  'if [ -z "$allow" ]; then',
  '  reason=$(echo "$response" | grep -o \'"reason":"[^"]*"\' | cut -d\'"\' -f4)',
  '  echo "[FailSafe] Commit blocked: $reason"',
  '  exit 1',
  'fi',
  (backup ? `\n# Chain to original hook\n"${backup}" "$@" || exit $?\n` : '') + 'exit 0',
  '',
].join("\n");

/** A real git repository, new for every test, whose hooks record that they ran. */
export class HookRepo {
  base = "";
  repo = "";
  hook = "";
  private server: http.Server | null = null;

  create(): void {
    this.base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "cg $HOME ")));
    this.repo = path.join(this.base, "repo");
    fs.mkdirSync(this.repo);
    this.git("init", "-q");
    this.hook = path.join(this.repo, ".git", "hooks", "pre-commit");
    fs.mkdirSync(path.dirname(this.hook), { recursive: true });
  }

  async destroy(): Promise<void> {
    await this.stop();
    try { fs.rmSync(this.base, { recursive: true, force: true }); } catch { /* Windows temp-dir locks */ }
  }

  git(...args: string[]): string {
    const r = spawnSync("git", args, { cwd: this.repo, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")} failed: ${r.stderr}`);
    return r.stdout.trim();
  }

  /** Async, so a server in this process can answer the hook. */
  commit(cwd = this.repo): Promise<{ code: number | null; output: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-m", "x"], { cwd });
      let output = "";
      child.stdout.on("data", (d) => { output += d; });
      child.stderr.on("data", (d) => { output += d; });
      child.on("error", reject);
      child.on("close", (code) => resolve({ code, output }));
    });
  }

  /** Installs the repository's own hook, which notes its name and exits as told. */
  original(exit: number, mode = 0o755, name = "original"): void {
    fs.writeFileSync(this.hook, `#!/bin/sh\necho ${name} >> "$(git rev-parse --git-common-dir)/ran"\nexit ${exit}\n`, { mode });
    fs.chmodSync(this.hook, mode);
  }

  runs(): string[] {
    const ran = path.join(this.repo, ".git", "ran");
    return fs.existsSync(ran) ? fs.readFileSync(ran, "utf8").trim().split("\n") : [];
  }

  /** Stands in for the Console server; returns its port. */
  serve(status: number, body: unknown): Promise<number> {
    const server = http.createServer((_req, res) => { res.statusCode = status; res.end(JSON.stringify(body)); });
    this.server = server;
    return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve((server.address() as AddressInfo).port)));
  }

  /** A port with nothing listening on it: VS Code closed. */
  async closedPort(): Promise<number> {
    const port = await this.serve(200, {});
    await this.stop();
    return port;
  }

  private async stop(): Promise<void> {
    const server = this.server;
    this.server = null;
    if (server) await new Promise((resolve) => server.close(resolve));
  }
}

export function useHookRepo(): HookRepo {
  const fixture = new HookRepo();
  beforeEach(() => fixture.create());
  afterEach(() => fixture.destroy());
  return fixture;
}
