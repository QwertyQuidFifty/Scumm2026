/**
 * K-7 scans everyone who walks into the Mech Store. If the player comes in
 * carrying a respirator or drone the voucher hasn't been punched for, K-7
 * spots it and redeems it on the spot (taking the credit, as usual), so
 * the player doesn't have to guess to hand it over.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import { voucherFlag, type VoucherPerk } from "../items/voucher.ts";
import { K7_RESPIRATOR_LINES } from "./courier.ts";
import { K7_DRONE_LINES } from "./gnats.ts";

const K7 = "shopkeeper";

/** The stage K-7's shop is (its id is a leftover from testing). */
export const MECH_STORE_STAGE_ID = "test-indoor";

/**
 * Where the player stands to deal with K-7: right up against the counter,
 * just to its side, close enough to hand the voucher over and be fitted
 * (it's up and to his left, so he faces left: see faceTowards).
 */
export const K7_COUNTER_SPOT = { x: 532, y: 616 } as const;
export const K7_COUNTER_FACING = "left" as const;

export const K7_GREETING_LINES = {
  detect:
    "Customer detected. Scanning... You are carrying unredeemed merchandise.",
  present: "Please present your voucher. Do not make me ask twice.",
  hello: "Hello to you too.",
  more: "Additional merchandise detected. Continuing.",
} as const;

/** What the player is carrying that the voucher covers. */
export interface Carrying {
  respirator: boolean;
  drone: boolean;
}

/** Which perks K-7 would redeem on sight: chipped, carried, not punched. */
export function perksToRedeem(
  redeemed: readonly VoucherPerk[],
  carrying: Carrying,
): VoucherPerk[] {
  if (!redeemed.includes("chip")) return [];
  const due: VoucherPerk[] = [];
  if (carrying.respirator && !redeemed.includes("respirator"))
    due.push("respirator");
  if (carrying.drone && !redeemed.includes("drone")) due.push("drone");
  return due;
}

/**
 * K-7's greeting as the player walks in, or undefined when there's
 * nothing to redeem.
 */
export function k7GreetingScene(
  redeemed: readonly VoucherPerk[],
  carrying: Carrying,
): CutsceneScript | undefined {
  const due = perksToRedeem(redeemed, carrying);
  if (due.length === 0) return undefined;
  const G = K7_GREETING_LINES;
  return {
    name: "k7-greeting",
    async play(cut) {
      await cut.walk([K7_COUNTER_SPOT]); // up to the counter first
      cut.face(K7_COUNTER_FACING);
      await cut.npcSay(K7, G.detect);
      await cut.npcSay(K7, G.present);
      await cut.say(G.hello);
      for (const [i, perk] of due.entries()) {
        if (i > 0) await cut.npcSay(K7, G.more);
        if (perk === "respirator") {
          const L = K7_RESPIRATOR_LINES;
          await cut.npcSay(K7, L.scan);
          await cut.npcSay(K7, L.proud);
          await cut.say(L.me);
          await cut.npcSay(K7, L.punch);
        } else {
          const L = K7_DRONE_LINES;
          await cut.npcSay(K7, L.detect);
          await cut.npcSay(K7, L.credit);
          await cut.say(L.you);
          await cut.npcSay(K7, L.punch);
        }
        cut.setFlag(voucherFlag(perk), true); // punched as it's said
      }
    },
    end(host) {
      host.placePlayer(K7_COUNTER_SPOT);
      host.facePlayer(K7_COUNTER_FACING);
      for (const perk of due) host.setFlag(voucherFlag(perk), true);
    },
  };
}

/** Set once K-7 has fitted the respirator and drone on the player. */
export const GEAR_FITTED_FLAG = "gear_fitted";

export const K7_FIT_LINES = {
  complete: "Voucher complete. Fitting items. Hold still.",
  again: "Again?",
  respirator: "Respirator: neck mount. The mouthpiece is sold separately.",
  sits: "So it just... sits there?",
  filters: "It filters what it can. Drone: front pocket. It knows the way.",
  warm: "It's warm. It's purring.",
  done: "Fitting complete. You are now basic. Congratulations.",
} as const;

/**
 * K-7 fits the respirator and drone once all three spots on the voucher
 * are punched, or undefined when that isn't due (not complete yet, or
 * already fitted).
 */
export function k7FitScene(
  redeemed: readonly VoucherPerk[],
  fitted: boolean,
): CutsceneScript | undefined {
  const complete = (["chip", "respirator", "drone"] as const).every((p) =>
    redeemed.includes(p),
  );
  if (!complete || fitted) return undefined;
  const L = K7_FIT_LINES;
  return {
    name: "k7-fit",
    async play(cut) {
      await cut.npcSay(K7, L.complete);
      await cut.say(L.again);
      await cut.npcSay(K7, L.respirator);
      cut.setFlag(GEAR_FITTED_FLAG, true); // on he goes
      await cut.say(L.sits);
      await cut.npcSay(K7, L.filters);
      await cut.say(L.warm);
      await cut.npcSay(K7, L.done);
    },
    end(host) {
      host.setFlag(GEAR_FITTED_FLAG, true);
    },
  };
}
