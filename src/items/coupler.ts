/**
 * The neural coupler: a free sample from K-7's counter, one per customer.
 * It plugs into the bar's hand dryer, which is how the courier hands over
 * his ID (see scenes/courier.ts).
 */
import type { InventoryItem } from "../InventorySystem";
import { buildCouplerArt } from "../sprites/courierArt.ts";

export const COUPLER_ITEM_ID = "neural-coupler";

export function createCouplerItem(): InventoryItem {
  return {
    id: COUPLER_ITEM_ID,
    name: "Neural Coupler",
    description:
      "A free neural coupler. It connects things to other things. The label says 'Results may vary'.",
    color: 0xff4fa0,
    icon: "COUPLER",
    iconArt: buildCouplerArt(4),
    defaultAction: "look",
  };
}
