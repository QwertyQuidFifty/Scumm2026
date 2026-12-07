/**
 * The delivery job: Jake's three parcels, each for a different place out in
 * the Wilds. Taking the job unlocks travel and puts the three places on the
 * map; each delivery removes its parcel and sets its delivered flag (see
 * the rooms for each place).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { InventoryItem } from "../InventorySystem";
import type { ActionType } from "../CommandPanel";
import { buildParcelArt } from "../sprites/parcelArt.ts";

/** Set once Jake has handed over the parcels. Puts the places on the map. */
export const DELIVERY_JOB_FLAG = "delivery_job";

export type Destination = "haven" | "noobs" | "scrapyard";

interface ParcelInfo {
  /** Where it goes, as Jake says it. */
  place: string;
  name: string;
  description: string;
  label: number;
}

export const PARCELS: Record<Destination, ParcelInfo> = {
  haven: {
    place: "the Haven gate",
    name: "Parcel (Haven gate)",
    description:
      "A parcel for someone inside the Haven. The label says HAVEN GATE - DO NOT SCAN, which is a bold thing to write on a parcel for the Haven.",
    label: 0xb8d8f0,
  },
  noobs: {
    place: "the Noob town",
    name: "Parcel (Noob town)",
    description:
      "A parcel for the Noob starter town. Brown paper and string, no tape, no barcode. The Noobs don't hold with barcodes.",
    label: 0x8ac070,
  },
  scrapyard: {
    place: "the scrapyard",
    name: "Parcel (scrapyard)",
    description:
      "A parcel for the gang at the scrapyard. Heavy for its size. It clinks. I'm choosing not to think about it.",
    label: 0xe08a3a,
  },
};

export const DESTINATIONS = Object.keys(PARCELS) as Destination[];

export const parcelItemId = (to: Destination): string => `parcel-${to}`;

/** Set when a parcel has been delivered. */
export const deliveredFlag = (to: Destination): string => `delivered_${to}`;

export function createParcelItem(to: Destination): InventoryItem {
  const p = PARCELS[to];
  return {
    id: parcelItemId(to),
    name: p.name,
    description: p.description,
    color: 0xa87848,
    icon: "BOX",
    iconArt: buildParcelArt(p.label, 4),
    defaultAction: "look",
  };
}

/** What he says if he tries to open or otherwise mess with a parcel. */
export const PARCEL_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = Object.fromEntries(
  DESTINATIONS.map((to) => [
    parcelItemId(to),
    {
      open: "Jake said don't open them. He said it twice, which means he meant it.",
      use: `That goes to ${PARCELS[to].place}. Not here.`,
      get: "I've already got it. That's the whole job, really.",
    },
  ]),
);
