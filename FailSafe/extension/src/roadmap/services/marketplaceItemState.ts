/**
 * Which fields of a marketplace item `~/.failsafe/marketplace/state.json` holds.
 *
 * Everything else (id, repository, name, permissions) comes from the catalog
 * compiled into the extension. A state file must not replace it: the id names
 * the folder that uninstall deletes (#468).
 */
import type { MarketplaceItem } from "./MarketplaceTypes";

const STATE_FIELDS: ReadonlySet<string> = new Set<keyof MarketplaceItem>([
  "status",
  "installPath",
  "installedAt",
  "lastUpdated",
  "securityScan",
  "trustTier",
  "sandboxEnabled",
]);

/** The state fields of `value`; empty when it is not an object. */
export function pickItemState(value: unknown): Partial<MarketplaceItem> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).filter(([key]) => STATE_FIELDS.has(key)));
}
