/**
 * The one place that deletes a marketplace item's folder (#468).
 *
 * A recursive delete goes wherever its path leads. When `~/.failsafe` or
 * `~/.failsafe/marketplace` is a link, that is a folder somewhere else, and an
 * id such as `../../Documents` leaves the marketplace folder without any link.
 * So a folder is deleted only when it is a real folder directly inside the
 * marketplace folder and no part of the path below the home folder is a link.
 *
 * Limit: the check and the delete are two steps. A program that can write to
 * the user's home folder could put a link in place between them.
 */
import * as fs from "fs";
import * as path from "path";
import { checkContained } from "../../qorlogic/containment";

export type RemoveResult = { success: boolean; error?: string };

/** The path to delete, or why it is refused. `cachePath` is `<home>/.failsafe/marketplace`; the home folder itself may be a link. */
function deletableFolder(cachePath: string, target: string): { path: string } | { reason: string } {
  if (path.dirname(target) !== path.resolve(cachePath)) return { reason: "outside-root" };
  const found = checkContained(path.resolve(cachePath, "..", ".."), target, "dir", cachePath);
  return found.ok ? { path: found.path } : { reason: found.reason };
}

/** Delete `<cachePath>/<id>`. Nothing there is a success, so an item whose folder was removed by hand can be uninstalled. */
export async function removeItemFolder(cachePath: string, id: string): Promise<RemoveResult> {
  const target = path.resolve(cachePath, id);
  try {
    if (!fs.lstatSync(target, { throwIfNoEntry: false })) return { success: true };
    const folder = deletableFolder(cachePath, target);
    if ("reason" in folder) {
      return {
        success: false,
        error: `Nothing was removed. ${target} is a link, is reached through a link, or is not a folder of the marketplace (${folder.reason}). `
          + "Check it, remove it yourself, then uninstall again.",
      };
    }
    await fs.promises.rm(folder.path, { recursive: true, force: true });
    return { success: true };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { success: false, error: `${target} could not be removed completely: ${reason}` };
  }
}
