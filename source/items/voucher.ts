/**
 * The voucher the voice behind the cryptic door hands the player in the
 * opening: good for three basic cybernetics (see backlog/docs/story.md).
 * It stays in the inventory and is punched as each one is redeemed; which
 * have been is kept as dialogue flags (`voucher_<perk>`), so dialogue can
 * check them too.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { InventoryItem } from "../InventorySystem";
import { buildVoucherArt } from "../sprites/voucherArt.ts";

export const VOUCHER_ITEM_ID = "voucher";

/** What the voucher covers, in the order of its punch spots. */
export const VOUCHER_PERKS = [
  { id: "respirator", name: "respirator" },
  { id: "drone", name: "mini drone" },
  { id: "implant", name: "brain implant" },
] as const;

export type VoucherPerk = (typeof VOUCHER_PERKS)[number]["id"];

/** The dialogue flag set once a perk has been redeemed. */
export const voucherFlag = (perk: VoucherPerk) => `voucher_${perk}`;

const list = (names: string[]) =>
  names.length <= 1
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** What Look says, given which perks have been redeemed. */
export function voucherDescription(redeemed: VoucherPerk[]): string {
  const done = VOUCHER_PERKS.filter((p) => redeemed.includes(p.id)).map(
    (p) => p.name,
  );
  const left = VOUCHER_PERKS.filter((p) => !redeemed.includes(p.id)).map(
    (p) => p.name,
  );
  const intro =
    "A voucher for three basic cybernetics: a respirator, a mini drone and a brain implant.";
  if (done.length === 0) return `${intro} Nothing punched yet.`;
  if (left.length === 0) return "A voucher, punched clean through three times.";
  return `${intro} The ${list(done)} ${done.length === 1 ? "is" : "are"} punched; the ${list(left)} still to come.`;
}

/** The voucher, punched for the perks already redeemed. */
export function createVoucherItem(redeemed: VoucherPerk[] = []): InventoryItem {
  return {
    id: VOUCHER_ITEM_ID,
    name: "Voucher",
    description: voucherDescription(redeemed),
    color: 0xff4fa0,
    icon: "VOUCHER",
    iconArt: buildVoucherArt(
      VOUCHER_PERKS.map((p) => redeemed.includes(p.id)),
      4,
    ),
    defaultAction: "look",
  };
}
