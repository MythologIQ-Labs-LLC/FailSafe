// #465: a save that fails part way leaves no recording behind and uses up no quota.
import { strict as assert } from "assert";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { AudioVaultService } from "../../roadmap/services/AudioVaultService";

suite("Audio vault: a failed audio write leaves nothing behind (#465)", () => {
  const { open, unlink, writeFile } = fs.promises;
  let root: string;
  let dir: string;
  let vault: AudioVaultService;

  setup(async () => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-audio-write-"));
    dir = path.join(root, ".failsafe", "audio");
    vault = new AudioVaultService(root, 700);
    await vault.init();
  });
  teardown(() => {
    Object.assign(fs.promises, { open, unlink, writeFile });
    fs.rmSync(root, { recursive: true, force: true });
  });

  /** Write half of the audio to the real file, then fail as a full disk does. */
  function failAudioWrites(): void {
    const full = () => Object.assign(new Error("no space left on device"), { code: "ENOSPC" });
    fs.promises.open = (async (...args: Parameters<typeof open>) => {
      const handle = await open(...args);
      if (!String(args[0]).endsWith(".webm")) return handle;
      const write = handle.writeFile.bind(handle);
      handle.writeFile = (async (data: Buffer) => {
        await write(data.subarray(0, data.length / 2));
        throw full();
      }) as typeof handle.writeFile;
      return handle;
    }) as typeof open;
    // The path form, which the vault used before.
    fs.promises.writeFile = (async (file: string, data: Buffer, options: fs.WriteFileOptions) => {
      await writeFile(file, data.subarray(0, data.length / 2), options as object);
      throw full();
    }) as unknown as typeof writeFile;
  }
  const restore = () => Object.assign(fs.promises, { open, unlink, writeFile });

  test("the save is refused with the original error, and no file or list entry stays", async () => {
    failAudioWrites();
    await assert.rejects(vault.storeAudio(Buffer.alloc(400, 65)), { code: "ENOSPC" });
    restore();
    assert.deepEqual(fs.readdirSync(dir), []);
    assert.deepEqual(await vault.listAudio(), []);
  });

  test("the next recording still fits the quota, and earlier ones are untouched", async () => {
    const kept = await vault.storeAudio(Buffer.from("earlier"));
    failAudioWrites();
    await assert.rejects(vault.storeAudio(Buffer.alloc(300, 65)), { code: "ENOSPC" });
    restore();
    const next = await vault.storeAudio(Buffer.alloc(300, 66));
    assert.deepEqual(await vault.getAudio(next), Buffer.alloc(300, 66));
    assert.equal(String(await vault.getAudio(kept)), "earlier");
  });

  test("a remainder that cannot be removed is reported, not hidden", async () => {
    failAudioWrites();
    fs.promises.unlink = (async (file: string) => {
      if (file.endsWith(".webm")) throw new Error("removal refused");
      return unlink(file);
    }) as typeof unlink;
    await assert.rejects(vault.storeAudio(Buffer.alloc(400, 65)), /AUDIO_VAULT_ROLLBACK_INCOMPLETE/);
  });

  test("a file that already has the name is kept", async () => {
    let taken = "";
    fs.promises.open = (async (...args: Parameters<typeof open>) => {
      if (String(args[0]).endsWith(".webm")) { taken = String(args[0]); fs.writeFileSync(taken, "not ours"); }
      return open(...args);
    }) as typeof open;
    fs.promises.writeFile = (async (file: string, data: Buffer, options: fs.WriteFileOptions) => {
      taken = file; fs.writeFileSync(file, "not ours");
      return writeFile(file, data, options as object);
    }) as unknown as typeof writeFile;
    await assert.rejects(vault.storeAudio(Buffer.from("speech")), { code: "EEXIST" });
    restore();
    assert.equal(fs.readFileSync(taken, "utf8"), "not ours");
  });
});
