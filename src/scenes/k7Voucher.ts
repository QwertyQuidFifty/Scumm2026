/**
 * Giving the voucher to K-7 in the Mech Store (Use voucher with K-7).
 *
 * The first time, K-7 scans the voucher and the player (and sees exactly
 * what he is, which he doesn't), tags him with a generic public ID chip
 * like an animal, and punches the first spot. Nothing goes in the
 * inventory: the chip is in him. Given again, K-7 says the other two
 * aren't available yet.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import { voucherFlag } from "../items/voucher.ts";

export const K7_ID = "shopkeeper";

/** Set once K-7 has chipped the player (the voucher's first punch). */
export const CHIP_FLAG = voucherFlag("chip");

export const K7_VOUCHER_LINES = {
  scan: "Voucher detected. Basic cybernetics, tier zero. Scanning bearer.",
  bearer:
    "Bearer: no ID. No implants. Skin: factory fresh. Another one from the reboot labs.",
  between: "Reboot labs? I'm just... between jobs.",
  item: "Item one of three: ID chip. Hold still.",
  ow: "OW! Did you just staple something into me?",
  tagged:
    "Generic public ID chip, as fitted to livestock, couriers and you. You may now be counted, scanned and refused entry by name.",
  pet: "Like a pet?",
  punch: "Pets are better behaved. Punching voucher.",
  again:
    "Item one of three: redeemed. Items two and three: not yet authorised. Please come back when you are more eligible.",
};

/** K-7 redeems the voucher's first punch: it chips the player. */
export const K7_VOUCHER_SCENE: CutsceneScript = {
  name: "k7-voucher",
  async play(cut) {
    const L = K7_VOUCHER_LINES;
    await cut.npcSay(K7_ID, L.scan);
    await cut.npcSay(K7_ID, L.bearer);
    await cut.say(L.between);
    await cut.npcSay(K7_ID, L.item);
    await cut.say(L.ow);
    cut.setFlag(CHIP_FLAG, true); // chipped, and the voucher is punched
    await cut.npcSay(K7_ID, L.tagged);
    await cut.say(L.pet);
    await cut.npcSay(K7_ID, L.punch);
  },
  end(host) {
    host.setFlag(CHIP_FLAG, true);
  },
};

/** Giving K-7 the voucher once the chip has been redeemed. */
export const K7_VOUCHER_AGAIN_SCENE: CutsceneScript = {
  name: "k7-voucher-again",
  async play(cut) {
    await cut.npcSay(K7_ID, K7_VOUCHER_LINES.again);
  },
  end() {},
};
