// #465: reading a recording never follows a link and never returns more than was checked.
import { strict as assert } from "assert";
import { execFileSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { AudioVaultService } from "../../roadmap/services/AudioVaultService";

const ID = "a".repeat(64);
const OVER_LIMIT = 50 * 1024 * 1024 + 1;

suite("Audio vault: bounded reads (#465)", () => {
  const { open } = fs.promises;
  let root: string;
  let file: string;
  let vault: AudioVaultService;

  setup(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-audio-bounded-"));
    vault = new AudioVaultService(root);
    await vault.init();
    file = path.join(root, ".failsafe", "audio", `${ID}.webm`);
    fs.writeFileSync(file, "recording");
  });
  teardown(() => {
    fs.promises.open = open;
    fs.rmSync(root, { recursive: true, force: true });
  });

  /** Change the real file right before it is opened, or right after its size was checked. */
  function changeFile(when: "before-open" | "after-check", change: () => void): void {
    fs.promises.open = (async (...args: Parameters<typeof open>) => {
      if (when === "before-open") change();
      const handle = await open(...args);
      const stat = handle.stat.bind(handle);
      handle.stat = (async () => {
        const info = await stat();
        if (when === "after-check") change();
        return info;
      }) as typeof handle.stat;
      return handle;
    }) as typeof open;
  }

  test("a hard link to a file outside the vault is not returned", async () => {
    const outside = path.join(root, "private.txt");
    fs.writeFileSync(outside, "private");
    fs.unlinkSync(file);
    fs.linkSync(outside, file);
    assert.equal(await vault.getAudio(ID), null);
    assert.equal(fs.readFileSync(outside, "utf8"), "private");
  });

  test("a file that passes the limit before it is opened is refused", async () => {
    changeFile("before-open", () => fs.truncateSync(file, OVER_LIMIT));
    // Compare the length: printing a 50 MiB buffer on failure would use up the test host's memory.
    assert.equal((await vault.getAudio(ID))?.length ?? null, null);
  });

  test("another file put in its place before it is opened is refused", async () => {
    const other = path.join(root, "other.webm");
    fs.writeFileSync(other, "not the checked file");
    changeFile("before-open", () => fs.renameSync(other, file));
    assert.equal(await vault.getAudio(ID), null);
  });

  test("a pipe put in its place is refused and does not make the read wait", async function () {
    if (process.platform === "win32") { this.skip(); return; } // no named pipes in folders there
    changeFile("before-open", () => { fs.unlinkSync(file); execFileSync("mkfifo", [file]); });
    let timer: NodeJS.Timeout | undefined;
    const waited = new Promise<string>((resolve) => { timer = setTimeout(() => resolve("still waiting"), 1000); });
    const result = await Promise.race([vault.getAudio(ID), waited]);
    clearTimeout(timer);
    // A read that waits holds a worker thread until someone writes, so let it go before failing.
    if (result === "still waiting") fs.closeSync(fs.openSync(file, fs.constants.O_WRONLY | fs.constants.O_NONBLOCK));
    assert.equal(result, null);
  });

  test("a file that grows after the check returns only the checked bytes", async () => {
    changeFile("after-check", () => fs.appendFileSync(file, " and more"));
    assert.equal(String(await vault.getAudio(ID)), "recording");
  });

  test("a file that is cut after the check is refused, not returned short", async () => {
    changeFile("after-check", () => fs.truncateSync(file, 3));
    assert.equal(await vault.getAudio(ID), null);
  });

  test("empty and multi-megabyte recordings are returned whole", async () => {
    fs.truncateSync(file, 0);
    assert.deepEqual(await vault.getAudio(ID), Buffer.alloc(0));
    const large = Buffer.alloc(3 * 1024 * 1024 + 7, "audio");
    assert.ok((await vault.getAudio(await vault.storeAudio(large)))?.equals(large));
  });
});
