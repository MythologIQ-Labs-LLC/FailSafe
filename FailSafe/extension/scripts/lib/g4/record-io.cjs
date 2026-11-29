"use strict";
const fs = require("node:fs");
const path = require("node:path");

/** Write complete staged bytes with exclusive create; flush bytes before publishing links. */
function stageOutput(file, bytes, onCreated) {
  const fd = fs.openSync(file, "wx", 0o600);
  try {
    // Bind the staged output to the inode created by our own exclusive open.
    // A foreign file using an expected name must never be deleted at cleanup.
    const info = fs.fstatSync(fd);
    onCreated({ dev: info.dev, ino: info.ino });
    const data = Buffer.from(bytes);
    for (let offset = 0; offset < data.length;) {
      const written = fs.writeSync(fd, data, offset, data.length - offset, offset);
      if (written < 1) throw new Error("G4 staging write made no progress");
      offset += written;
    }
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

/** Best-effort directory metadata flush where the host supports directory fsync. */
/** Directory-fsync error codes that mean "unsupported here", per platform; every other code is a real failure. */
const UNSUPPORTED_DIR_FSYNC = Object.freeze({ win32: ["EISDIR", "EINVAL", "EPERM", "EACCES", "ENOTSUP"], darwin: ["EINVAL", "ENOTSUP"] });

function syncDirectory(dir) {
  let fd;
  try {
    fd = fs.openSync(dir, "r");
    fs.fsyncSync(fd);
  } catch (err) {
    // Directory fsync is unsupported on some Windows and macOS filesystems.
    // A genuine I/O failure (EIO/ENOSPC/EROFS), or Linux permission failure,
    // is NOT an optional feature: fail and roll back our own published files.
    const unsupported = UNSUPPORTED_DIR_FSYNC[process.platform] || [];
    if (!unsupported.includes(err.code)) throw err;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

module.exports = { stageOutput, syncDirectory };
