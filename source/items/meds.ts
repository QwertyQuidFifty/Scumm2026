/**
 * The anti-rejection meds: the only thing the player owns at the start,
 * fresh from a full reboot (see backlog/docs/story.md). They keep his new
 * skin graft and bone marrow from rejecting him.
 */
import type { InventoryItem } from "../InventorySystem";
import { buildMedsArt } from "../sprites/medsArt.ts";

export const MEDS_ITEM_ID = "anti-rejection-meds";

export function createMedsItem(): InventoryItem {
  return {
    id: MEDS_ITEM_ID,
    name: "Anti-rejection Meds",
    description:
      "Anti-rejection meds. Two a day keeps my new skin from sliding off. 'May cause drowsiness in patients, and anything that bites them.'",
    color: 0xe08a28,
    icon: "MEDS",
    iconArt: buildMedsArt(4),
    defaultAction: "look",
  };
}
