/**
 * The gnat puzzle's items: a gnat that bit the player while he was full of
 * drowsy meds, and the mini drone Maya makes out of it.
 */
import type { InventoryItem } from "../InventorySystem";
import { buildDroneArt, buildGnatArt } from "../sprites/gnatArt.ts";

export const GNAT_ITEM_ID = "dozy-gnat";
export const DRONE_ITEM_ID = "mini-drone";

export function createGnatItem(): InventoryItem {
  return {
    id: GNAT_ITEM_ID,
    name: "Dozy Gnat",
    description:
      "A gnat, in one piece and fast asleep. It's snoring in binary.",
    color: 0x8a94a4,
    icon: "GNAT",
    iconArt: buildGnatArt(4),
    defaultAction: "look",
  };
}

export function createDroneItem(): InventoryItem {
  return {
    id: DRONE_ITEM_ID,
    name: "Mini Drone",
    description:
      "My own mini drone. It chases gnats, when it can fly in a straight line.",
    color: 0x45e6e6,
    icon: "DRONE",
    iconArt: buildDroneArt(4),
    defaultAction: "look",
  };
}
