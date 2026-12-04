/**
 * The courier puzzle: how the player gets the voucher's respirator.
 *
 * K-7's courier is hiding in the bar's restroom. The bouncer ordered a new
 * right arm and got a left one, then another, and now wants a word with
 * the courier. The respirator is in the courier's crate on the street,
 * up the street, in view of the bouncer, and only a courier ID opens it.
 *
 * The courier won't come out, but he is jacked into the hand dryer, and
 * the dryer has a service socket on the bar side of the wall. K-7 gives
 * away free neural couplers (one per customer, customers only). Plug one
 * in, take hold of it, and the courier dumps his whole courier identity
 * onto the player's chip. The crate opens for him, he takes the
 * respirator, and K-7 punches the voucher.
 *
 * Where it has got to is kept in flags, so it is saved with the game.
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import { COUPLER_ITEM_ID } from "../items/coupler.ts";
import { RESPIRATOR_ITEM_ID } from "../items/respirator.ts";
import { voucherFlag } from "../items/voucher.ts";
import { BAR_LAYOUT, artRowBottom, BAR_PIXEL } from "../stages/barLayout.ts";

export const SAMPLE_BOWL_ID = "sample-bowl";
export const DRYER_SOCKET_ID = "dryer-socket";
export const CRATE_ID = "delivery-crate";

const K7 = "shopkeeper";
const BOUNCER = "bouncer";

export const COURIER_FLAGS = {
  /** He has had his free coupler. */
  sample: "coupler_taken",
  /** The coupler is in the dryer's service socket. */
  plugged: "coupler_plugged",
  /** The courier's ID is on his chip. */
  id: "courier_id",
  /** The crate is open (and the respirator out of it). */
  crate: "crate_open",
} as const;

/** The overlays that show how far it has got. */
export const COURIER_OVERLAYS = {
  crateShut: "crate-closed",
  crateOpen: "crate-open",
  socket: "socket-empty",
  plugged: "socket-coupler",
} as const;

/** Which overlays to show, given the flags. */
export function courierOverlays(flag: (key: string) => unknown): {
  id: string;
  visible: boolean;
}[] {
  const open = flag(COURIER_FLAGS.crate) === true;
  const plugged = flag(COURIER_FLAGS.plugged) === true;
  return [
    { id: COURIER_OVERLAYS.crateShut, visible: !open },
    { id: COURIER_OVERLAYS.crateOpen, visible: open },
    { id: COURIER_OVERLAYS.socket, visible: !plugged },
    { id: COURIER_OVERLAYS.plugged, visible: plugged },
  ];
}

/** Where the courier's lines are captioned: over the restroom door. */
export const RESTROOM_VOICE_AT = {
  x: Math.round(
    ((BAR_LAYOUT.restroom.x0 + BAR_LAYOUT.restroom.x1 + 1) / 2) * BAR_PIXEL,
  ),
  y: artRowBottom(BAR_LAYOUT.restroom.y0) - 66,
};
export const COURIER_COLOR = 0xffd870;

/**
 * The crate up the street on the bar's side, off the walkable floor: its
 * wheel on the ground. Overlays don't follow the street's perspective, so
 * it's drawn with smaller pixels to look as far away as it stands.
 */
export const CRATE = { x: 604, y: 612 };
/** The crate's pixel size there (a person is about 0.65 of their size by the door). */
export const CRATE_PIXEL = 2.5;
/** The crate's size on screen, in game units. */
export const CRATE_SIZE = { w: 20 * CRATE_PIXEL, h: 18 * CRATE_PIXEL };
/** The dryer's service socket, on the bar wall left of the restroom door. */
export const SOCKET_AT = { x: 393 * BAR_PIXEL, y: artRowBottom(75) };
/** K-7's bowl of samples, on the right of the shop counter. */
export const BOWL_FOOT = { x: 578, y: 436 };
const CRATE_VOICE_AT = { x: CRATE.x, y: CRATE.y - CRATE_SIZE.h - 20 };
const CRATE_COLOR = 0x45e6e6;

/** What the player's chip shakes him with (the dryer's roar). */
export const JOLT_EFFECT = "dryer-jolt";
export const JOLT_MS = 1200;

export const SAMPLE_LINES = {
  noChip:
    "Free samples are for customers. Customers have ID. You have a haircut.",
  take: "One free neural coupler per customer. Your one is now used up.",
  what: "What does it do?",
  does: "It connects things to other things. Results may vary.",
  again: "One per customer. You are on file. Specifically, in your neck.",
} as const;

export const PLUG_LINES = {
  plug: "Free sample, meet hand dryer.",
  whir: "*the hand dryer whirs up, curious*",
  who: "Hey! Who's on my dryer?",
} as const;

export const COURIER_ID_LINES = {
  line: "Whoa. Somebody's on the line. A public chip, fresh out of the box...",
  why: "K-7 sent me for the respirator. It's in your crate.",
  crate: "The crate. Where HE can see it.",
  him: "Him?",
  arm: "The guy on the door. Long coat. Mirrored shades. I delivered his new right arm. It was a left arm.",
  swap: "So swap it.",
  swapped:
    "I did. The new one was also a left arm. Now he has three, and he wants to talk to the courier.",
  deal: "Tell you what. Take my courier ID. Take the crate, the round, the whole job. Hold still.",
  roar: "*the hand dryer ROARS*",
  hair: "My hair! ...No, it's fine. It always does this.",
  done: "Done. Congratulations, you're a courier. You have 412 overdue deliveries.",
  wait: "Wait, what?",
  bye: "The crate opens for you now. Don't let HIM see your ID. Bye!",
  flush: "*FLUSH*",
} as const;

export const SOCKET_LINES = {
  empty: "There's nothing in it to use. I'd need something that plugs in.",
  fused:
    "The coupler's fused in. And I'm not touching that dryer again. My hair's still humming.",
  wrongItem:
    "That doesn't plug into a dryer. Nothing should plug into a dryer.",
} as const;

export const CRATE_LINES = {
  locked: "COURIER ID REQUIRED. DETECTED: NO ID. ARE YOU A PIGEON?",
  public:
    "COURIER ID REQUIRED. DETECTED: GENERIC PUBLIC ID. CATEGORY: LIVESTOCK.",
  accepted: "COURIER ID ACCEPTED. WELCOME BACK. YOU ARE NINE DAYS LATE.",
  dig: "Left arm. Left arm. Left arm... Respirator!",
  asks: "...You a courier now?",
  no: "No. Never. Just... curious about crates.",
  arm: "Good. The courier owes me an arm. A right one.",
  empty: "Just left arms now. Dozens of them, all waving goodbye.",
} as const;

export const K7_RESPIRATOR_LINES = {
  first: "Item one comes first. Please present your voucher.",
  scan: "Scanning. One respirator, nine days late, delivered by... you.",
  proud: "I am pleased with my delivery times.",
  me: "I delivered it! To myself!",
  punch:
    "Courier ID confirmed. You have 412 overdue deliveries. Punching voucher.",
  done: "Item two is already redeemed. Breathe responsibly.",
} as const;

/** What K-7 says to the voucher once there's nothing left to hand over. */
export const K7_STATUS_LINES = {
  chipOnly:
    "Item one: redeemed. Item two: the courier is still in the bar. Item three: I am still not saying 'Maya'.",
  noRespirator:
    "Items one and three: redeemed. Item two: the courier is still in the bar.",
  noDrone:
    "Items one and two: redeemed. Item three: I am still not saying 'Maya'.",
  all: "All three items redeemed. Voucher complete. Please enjoy being basic.",
} as const;

/** Getting a sample from the bowl: not chipped, the first, or another. */
export function sampleOutcome(
  chipped: boolean,
  taken: boolean,
): "no-chip" | "take" | "again" {
  if (!chipped) return "no-chip";
  return taken ? "again" : "take";
}

/** Opening the crate: no ID, a public one, the courier's, or open already. */
export function crateOutcome(
  flag: (key: string) => unknown,
): "no-id" | "public" | "open" | "empty" {
  if (flag(COURIER_FLAGS.crate) === true) return "empty";
  if (flag(COURIER_FLAGS.id) === true) return "open";
  return flag(voucherFlag("chip")) === true ? "public" : "no-id";
}

/** Using the dryer socket: empty, plugged in (the ID scene), or done. */
export function socketOutcome(
  flag: (key: string) => unknown,
): "empty" | "transfer" | "fused" {
  if (flag(COURIER_FLAGS.id) === true) return "fused";
  return flag(COURIER_FLAGS.plugged) === true ? "transfer" : "empty";
}

const says = (name: string, npcId: string, line: string): CutsceneScript => ({
  name,
  async play(cut) {
    await cut.npcSay(npcId, line);
  },
  end() {},
});

/** Reaching into K-7's bowl of free samples. */
export function sampleScene(chipped: boolean, taken: boolean): CutsceneScript {
  const L = SAMPLE_LINES;
  const outcome = sampleOutcome(chipped, taken);
  if (outcome === "no-chip") return says("sample-no-chip", K7, L.noChip);
  if (outcome === "again") return says("sample-again", K7, L.again);
  return {
    name: "sample-take",
    async play(cut) {
      cut.receive(COUPLER_ITEM_ID);
      await cut.npcSay(K7, L.take);
      await cut.say(L.what);
      await cut.npcSay(K7, L.does);
    },
    end(host) {
      host.addItem(COUPLER_ITEM_ID);
      host.setFlag(COURIER_FLAGS.sample, true);
    },
  };
}

/** Plugging the coupler into the dryer's service socket. */
export const PLUG_SCENE: CutsceneScript = {
  name: "plug-coupler",
  async play(cut) {
    const L = PLUG_LINES;
    cut.give(COUPLER_ITEM_ID);
    cut.setFlag(COURIER_FLAGS.plugged, true);
    await cut.say(L.plug);
    await cut.voice(L.whir, RESTROOM_VOICE_AT, 0x9ad0ff);
    await cut.voice(L.who, RESTROOM_VOICE_AT, COURIER_COLOR);
  },
  end(host) {
    host.removeItem(COUPLER_ITEM_ID);
    host.setFlag(COURIER_FLAGS.plugged, true);
  },
};

/** Holding the plugged-in coupler: the courier hands over his ID. */
export const COURIER_ID_SCENE: CutsceneScript = {
  name: "courier-id",
  async play(cut) {
    const L = COURIER_ID_LINES;
    const courier = (line: string) =>
      cut.voice(line, RESTROOM_VOICE_AT, COURIER_COLOR);
    await courier(L.line);
    await cut.say(L.why);
    await courier(L.crate);
    await cut.say(L.him);
    await courier(L.arm);
    await cut.say(L.swap);
    await courier(L.swapped);
    await courier(L.deal);
    cut.effect(JOLT_EFFECT);
    await cut.voice(L.roar, RESTROOM_VOICE_AT, 0x9ad0ff);
    await cut.wait(JOLT_MS / 2);
    await cut.say(L.hair);
    await courier(L.done);
    await cut.say(L.wait);
    await courier(L.bye);
    await cut.voice(L.flush, RESTROOM_VOICE_AT, 0x9ad0ff);
  },
  end(host) {
    host.setFlag(COURIER_FLAGS.id, true);
  },
};

/** Opening the crate, by what he has to show it. */
export function crateScene(flag: (key: string) => unknown): CutsceneScript {
  const L = CRATE_LINES;
  const lock = (name: string, line: string): CutsceneScript => ({
    name,
    async play(cut) {
      await cut.voice(line, CRATE_VOICE_AT, CRATE_COLOR);
    },
    end() {},
  });
  const outcome = crateOutcome(flag);
  if (outcome === "no-id") return lock("crate-no-id", L.locked);
  if (outcome === "public") return lock("crate-public", L.public);
  if (outcome === "empty") {
    return {
      name: "crate-empty",
      async play(cut) {
        await cut.say(L.empty);
      },
      end() {},
    };
  }
  return {
    name: "crate-open",
    async play(cut) {
      await cut.voice(L.accepted, CRATE_VOICE_AT, CRATE_COLOR);
      cut.setFlag(COURIER_FLAGS.crate, true);
      await cut.say(L.dig);
      cut.receive(RESPIRATOR_ITEM_ID);
      await cut.npcSay(BOUNCER, L.asks);
      await cut.say(L.no);
      await cut.npcSay(BOUNCER, L.arm);
    },
    end(host) {
      host.setFlag(COURIER_FLAGS.crate, true);
      host.addItem(RESPIRATOR_ITEM_ID);
    },
  };
}

/** K-7 punches the voucher for the respirator. */
export const K7_RESPIRATOR_SCENE: CutsceneScript = {
  name: "k7-respirator",
  async play(cut) {
    const L = K7_RESPIRATOR_LINES;
    await cut.npcSay(K7, L.scan);
    await cut.npcSay(K7, L.proud);
    await cut.say(L.me);
    await cut.npcSay(K7, L.punch);
  },
  end(host) {
    host.setFlag(voucherFlag("respirator"), true);
  },
};

/** What K-7 does when shown the respirator, by what has been redeemed. */
export function k7RespiratorScene(redeemed: readonly string[]): CutsceneScript {
  const L = K7_RESPIRATOR_LINES;
  if (!redeemed.includes("chip"))
    return says("k7-respirator-line", K7, L.first);
  if (redeemed.includes("respirator"))
    return says("k7-respirator-line", K7, L.done);
  return K7_RESPIRATOR_SCENE;
}

/** K-7's answer to the voucher when there's nothing new to hand over. */
export function k7StatusLine(redeemed: readonly string[]): string {
  const respirator = redeemed.includes("respirator");
  const drone = redeemed.includes("drone");
  if (respirator && drone) return K7_STATUS_LINES.all;
  if (respirator) return K7_STATUS_LINES.noDrone;
  if (drone) return K7_STATUS_LINES.noRespirator;
  return K7_STATUS_LINES.chipOnly;
}
