/**
 * The respirator: the first of the voucher's three basic cybernetics, which
 * K-7 hands over in the Mech Store. It isn't fitted yet (that happens
 * somewhere else, later), so for now it's an inventory item.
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
