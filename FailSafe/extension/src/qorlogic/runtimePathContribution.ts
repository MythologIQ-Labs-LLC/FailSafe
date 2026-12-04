/**
 * #463 PR-2 (LD8): put the runtime's launcher directory (`qor-logic`,
 * `qor-python` only) on PATH for shells under VS Code's environment
 * collection. Never contributes a PYTHON* variable or an interpreter name.
 */

import * as path from 'path';

export interface PathCollectionLike {
  prepend(variable: string, value: string): void;
  delete(variable: string): void;
}

export function applyRuntimePath(collection: PathCollectionLike, runtime: { launcherDir: string } | undefined): void {
  if (!runtime) {
    collection.delete('PATH');
    return;
  }
  collection.prepend('PATH', runtime.launcherDir + path.delimiter);
}
