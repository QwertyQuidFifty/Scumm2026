/**
 * The sealed package the voice behind the cryptic door hands the player at
 * the start: "Give this to the unit in the shop, it'll take care of the
 * rest."
 */
import type { InventoryItem } from "../InventorySystem";
import { buildPackageArt } from "../sprites/packageArt.ts";

export const PACKAGE_ITEM_ID = "sealed-package";

export function createPackageItem(): InventoryItem {
  return {
    id: PACKAGE_ITEM_ID,
    name: "Sealed Package",
    description:
      "A small package, wrapped in grey plastic and taped shut. For the unit in the shop, apparently.",
    color: 0x7c7c88,
    icon: "BOX",
    iconArt: buildPackageArt(4),
    defaultAction: "look",
  };
}
