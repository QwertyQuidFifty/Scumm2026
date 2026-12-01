/**
 * Giving the voucher to K-7 in the Mech Store (Use voucher with K-7).
 *
 * The first time, K-7 scans the voucher and the player, punches the first
 * spot and hands over a respirator, and explains that fitting isn't
 * included. Given again, K-7 says the other two aren't available yet.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import { RESPIRATOR_ITEM_ID } from "../items/respirator.ts";
import { voucherFlag } from "../items/voucher.ts";

export const K7_ID = "shopkeeper";

export const K7_VOUCHER_LINES = {
  scan: "Voucher detected. Basic cybernetics, tier zero. Scanning bearer.",
  bearer: "Bearer: unmodified human. Extremely unmodified. Smooth, even.",
  item: "Item one of three: respirator. Punching voucher.",
  noFitting:
    "Fitting is not included. Fitting requires a licensed clinic. I am not a licensed clinic. I am a shop.",
  where: "So where do I get it fitted?",
  elsewhere: "Elsewhere.",
  again:
    "Item one of three: redeemed. Items two and three: not yet authorised. Please come back when you are more eligible.",
};

/** K-7 redeems the voucher's first punch for a respirator. */
export const K7_VOUCHER_SCENE: CutsceneScript = {
  name: "k7-voucher",
  async play(cut) {
    const L = K7_VOUCHER_LINES;
    await cut.npcSay(K7_ID, L.scan);
    await cut.npcSay(K7_ID, L.bearer);
    await cut.npcSay(K7_ID, L.item);
    cut.setFlag(voucherFlag("respirator"), true); // the voucher is punched
    cut.receive(RESPIRATOR_ITEM_ID);
    await cut.npcSay(K7_ID, L.noFitting);
    await cut.say(L.where);
    await cut.npcSay(K7_ID, L.elsewhere);
  },
  end(host) {
    host.setFlag(voucherFlag("respirator"), true);
    host.addItem(RESPIRATOR_ITEM_ID);
  },
};

/** Giving K-7 the voucher once the respirator has been redeemed. */
export const K7_VOUCHER_AGAIN_SCENE: CutsceneScript = {
  name: "k7-voucher-again",
  async play(cut) {
    await cut.npcSay(K7_ID, K7_VOUCHER_LINES.again);
  },
  end() {},
};
