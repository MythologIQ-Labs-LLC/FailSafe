// #736 LD12: directory links that run on every platform. Windows junctions need
// no symlink privilege and report isSymbolicLink() === true through lstat.
import * as fs from 'fs';

export function linkDirectory(target: string, at: string): void {
  fs.symlinkSync(target, at, process.platform === 'win32' ? 'junction' : 'dir');
}
