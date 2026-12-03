/**
 * The respirator: the second of the voucher's three basic cybernetics.
 * Nothing hands it over yet (that needs a quest, later); the item and its
 * icon are ready for when something does.
 */
import type { InventoryItem } from "../InventorySystem";
import { buildRespiratorArt } from "../sprites/respiratorArt.ts";

export const RESPIRATOR_ITEM_ID = "respirator";

export function createRespiratorItem(): InventoryItem {
  return {
    id: RESPIRATOR_ITEM_ID,
    name: "Respirator",
    description:
      "A respirator, still in its anti-static wrap. It needs fitting, and K-7 doesn't do fitting.",
    color: 0x7a8496,
    icon: "MASK",
    iconArt: buildRespiratorArt(4),
    defaultAction: "look",
  };
}
