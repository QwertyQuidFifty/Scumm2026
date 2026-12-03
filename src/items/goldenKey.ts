/** The golden key, picked up off the street. */
import type { InventoryItem } from "../InventorySystem";
import { buildKeyArt } from "../sprites/keyArt.ts";

export const GOLDEN_KEY_ID = "golden-key";

export function createGoldenKeyItem(): InventoryItem {
  return {
    id: GOLDEN_KEY_ID,
    name: "Golden Key",
    description: "A shiny golden key that might unlock something important",
    color: 0xffd700, // Gold color
    icon: "KEY",
    iconArt: buildKeyArt(3),
    defaultAction: "look", // All inventory items default to Look
  };
}
