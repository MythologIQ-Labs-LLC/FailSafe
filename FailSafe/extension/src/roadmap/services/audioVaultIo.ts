/** File primitives for AudioVaultService (#465): the capture lock, all-or-nothing writes and bounded reads. */
import * as fs from "fs";

/** An existing lock is another writer: report busy, never wait on or remove it. */
export async function openCaptureLock(lockPath: string): Promise<fs.promises.FileHandle> {
  try {
    return await fs.promises.open(lockPath, "wx", 0o600);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new Error("AUDIO_VAULT_WRITE_BUSY");
    throw error;
  }
}

async function attemptCleanup(errors: unknown[], step: () => Promise<void>): Promise<void> {
  try { await step(); } catch (error) { errors.push(error); }
}

/**
 * Create one vault file, or leave nothing behind. A write that fails part way would otherwise
 * stay in the list as a recording and use up quota. `undo` names files this capture made before.
 */
export async function writeNewFile(
  file: string, contents: Buffer | string, undo: readonly string[] = [],
): Promise<void> {
  let handle: fs.promises.FileHandle | undefined;
  const created = [...undo];
  try {
    // Exclusive creation refuses collisions and planted links.
    handle = await fs.promises.open(file, "wx", 0o600);
    // Only now is the file ours: after a refused open, whatever has this name stays.
    created.unshift(file);
    await handle.writeFile(contents);
    await handle.close();
    handle = undefined;
  } catch (failure) {
    await rollbackCapture(failure, handle, created);
  }
}

/** Undo a failed capture: close the open file, then remove what this writer created. */
async function rollbackCapture(
  failure: unknown, handle: fs.promises.FileHandle | undefined, created: readonly string[],
): Promise<never> {
  const errors: unknown[] = [failure];
  if (handle) await attemptCleanup(errors, () => handle.close());
  for (const file of created) await attemptCleanup(errors, () => fs.promises.unlink(file));
  if (errors.length > 1) throw new AggregateError(errors, "AUDIO_VAULT_ROLLBACK_INCOMPLETE");
  throw failure;
}

/** A recording is a plain file of allowed size. A second name means it may live outside the vault. */
function isReadableRecording(info: fs.Stats, maxBytes: number): boolean {
  return info.isFile() && info.nlink <= 1 && info.size <= maxBytes;
}

/** Read up to `size` bytes, so a file that grows meanwhile cannot go past the checked size. */
async function readExactly(handle: fs.promises.FileHandle, size: number): Promise<Buffer | null> {
  const data = Buffer.alloc(size);
  let offset = 0;
  while (offset < size) {
    const { bytesRead } = await handle.read(data, offset, size - offset, offset);
    if (bytesRead === 0) return null;
    offset += bytesRead;
  }
  return data;
}

/** No link is followed, and a pipe put in the file's place cannot make the open wait for a writer. */
const READ_FLAGS =
  fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0) | (fs.constants.O_NONBLOCK ?? 0);

/** Return a recording, or null when it is a link, too large, or was swapped or cut meanwhile. */
export async function readRecording(file: string, maxBytes: number): Promise<Buffer | null> {
  const before = await fs.promises.lstat(file);
  if (!isReadableRecording(before, maxBytes)) return null;
  const handle = await fs.promises.open(file, READ_FLAGS);
  try {
    const opened = await handle.stat();
    const same = opened.dev === before.dev && opened.ino === before.ino;
    if (!same || !isReadableRecording(opened, maxBytes)) return null;
    return await readExactly(handle, opened.size);
  } finally {
    await handle.close();
  }
}
