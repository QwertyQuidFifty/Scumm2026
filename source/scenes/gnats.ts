/**
 * The gnat puzzle: how the player gets the voucher's mini drone.
 *
 * Gnats bite, then should fly home to report. A design fault saves the
 * player: they were built to pass for real bugs, so they can't leave the
 * light, and nobody ever gets the report. They are too quick to grab,
 * unless he has taken his drowsy meds first: then the one that bites him
 * falls asleep. Maya turns it into a drone (and turns the fault off), they
 * try it out on the swarm, and K-7 punches the voucher for it.
 *
 * Where it has got to is kept in flags, so it is saved with the game.
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import { DRONE_ITEM_ID, GNAT_ITEM_ID } from "../items/gnat.ts";
import { voucherFlag } from "../items/voucher.ts";

export const GNATS_ID = "gnats";
/** The sleeping gnat lying in the street. */
export const FALLEN_GNAT_ID = "fallen-gnat";
export const MAYA_ID = "street-vendor";

export const GNAT_FLAGS = {
  /** He has taken a pill (and hasn't been bitten since). */
  drowsy: "meds_taken",
  /** A gnat is asleep on the ground. */
  down: "gnat_down",
  /** One has fallen for it; the others now stay away. */
  caught: "gnat_caught",
  /** Maya has made the drone. */
  drone: "maya_drone_made",
} as const;

/** Where the swarm hovers, and where a dozy gnat lands. */
export const SWARM = { x: 320, y: 545 };
export const LANDING = { x: 335, y: 676 };

/** What the gnats layer draws when a scene asks. */
export const BITE_EFFECT = "gnat-bite";
export const DOZE_EFFECT = "gnat-doze";
/** The new drone's test flight: out of his pocket, and one gnat less. */
export const DRONE_EFFECT = "drone-test";
/** How long each takes, start to finish. */
export const BITE_MS = 2800;
export const DOZE_MS = 3600;
export const DRONE_MS = 3600;
/** When, in the test flight, the drone fires. */
export const ZAP_MS = 1500;
/** When, in either, the needle goes in. */
export const STING_MS = 600;

/** How big a gnat is drawn, flying or asleep (the same speck either way). */
export const GNAT_SCALE = 1.5;
/** The sleeping gnat: on the ground, tipped over on its side. */
export const ASLEEP_POSE = { x: LANDING.x, y: LANDING.y - 2, rotation: 0.45 };

/**
 * The drowsy gnat after it has drunk (t from the start of the bite, ms):
 * it spirals down from his neck, then drops the last bit to the ground,
 * tipping over, and lies there just as it will sleep.
 */
export function dozeFlight(
  t: number,
  neck: { x: number; y: number },
): { x: number; y: number; rotation: number } {
  const start = STING_MS + 400;
  if (t < start) return { x: neck.x, y: neck.y, rotation: 0 };
  const k = Math.min(1, (t - start) / (DOZE_MS - start));
  const over = { x: ASLEEP_POSE.x, y: ASLEEP_POSE.y - 34 };
  const SPIRAL = 0.78;
  if (k < SPIRAL) {
    // Round and round, and down, slowing as it goes.
    const s = k / SPIRAL;
    return {
      x: neck.x + (over.x - neck.x) * s + 34 * Math.sin(s * 14) * (1 - s),
      y: neck.y + (over.y - neck.y) * s + 18 * Math.sin(s * 11) * (1 - s),
      rotation: 0,
    };
  }
  // Out cold: it drops, tipping onto its side.
  const d = (k - SPIRAL) / (1 - SPIRAL);
  return {
    x: over.x,
    y: over.y + (ASLEEP_POSE.y - over.y) * d * d,
    rotation: ASLEEP_POSE.rotation * d,
  };
}

export const GNAT_LINES = {
  ow: "OW! Right in the neck!",
  report: "*BZZT* BLOOD ACQUIRED. FLYING HOME TO REPORT... OOH, LIGHT.",
  gone: "Back to the sign with the others. Too quick to grab. If only it'd slow down.",
  yawn: "OW! ...That's odd. It's yawning.",
  doze: "*BZZ... zzt...* BLOOD ACQ... BLUH... FIVE MORE MINUTES...",
  asleep: "It's asleep. I've bored drones before, but never this fast.",
  wary: "They're keeping their distance. Word gets around.",
  pickUp: "Got you. Sweet dreams, you little vampire.",
  pill: "*gulp* ...My eyelids just got very heavy.",
  anotherPill: "I'm drowsy enough. One more and I'll nap standing up.",
  plainPill: "*gulp* Chalky. With a hint of lawsuit.",
} as const;

export const MAYA_DRONE_LINES = {
  look: "Is that a whole gnat? Alive? Nobody catches those! How did you do it?",
  how: "It drank me and passed out.",
  work: "I've had dates like that. Hold my soldering iron.",
  snip: "Wipe your blood off its drive... snip the snitch wire... and moth mode off, or it'll stare at that sign forever. There. It's yours.",
  test: "Come on. Let's see if it bites back.",
  go: "Go get 'em, little guy.",
  zap: "TARGET: GNAT. *PEW*",
  hit: "Ha! One less snitch on this street.",
  pocket:
    "Keep it in your front pocket. Anything buzzes at you, it buzzes back.",
  ok: "Front pocket. Got it.",
} as const;

export const K7_DRONE_LINES = {
  first: "Item one comes first. Please present your voucher.",
  detect: "Scanning. One mini drone, handmade, one confirmed kill.",
  credit: "I am pleased with how well I have provided this drone.",
  you: "You? You didn't do anything!",
  punch: "I did not mention Maya. Repeatedly. Punching voucher.",
  done: "Item three is already redeemed. You are welcome.",
} as const;

/** Reach for the gnats: one bites. `drowsy` decides how that goes. */
export function biteScene(drowsy: boolean): CutsceneScript {
  const L = GNAT_LINES;
  return {
    name: drowsy ? "gnat-doze" : "gnat-bite",
    async play(cut) {
      cut.effect(drowsy ? DOZE_EFFECT : BITE_EFFECT);
      await cut.wait(STING_MS);
      await cut.say(drowsy ? L.yawn : L.ow);
      await cut.voice(drowsy ? L.doze : L.report, GNAT_VOICE, 0xff6a6a);
      await cut.say(drowsy ? L.asleep : L.gone);
    },
    end(host) {
      if (!drowsy) return;
      host.setFlag(GNAT_FLAGS.drowsy, false);
      host.setFlag(GNAT_FLAGS.caught, true);
      host.setFlag(GNAT_FLAGS.down, true);
    },
  };
}

/** Where gnat captions go: over the swarm. */
const GNAT_VOICE = { x: SWARM.x, y: SWARM.y - 60 };

/** Where they stand to try the drone out: either side of the swarm. */
export const TEST_SPOTS = {
  player: { x: 410, y: 676 },
  maya: { x: 225, y: 695 },
};
/** Where the drone's caption goes: just off the swarm, on his side. */
const DRONE_VOICE = { x: SWARM.x + 60, y: SWARM.y - 50 };

/**
 * Give Maya the gnat: she makes the drone, and they try it out on the
 * swarm. She stays there until he leaves the street.
 */
export const MAYA_DRONE_SCENE: CutsceneScript = {
  name: "maya-drone",
  async play(cut) {
    const L = MAYA_DRONE_LINES;
    await cut.npcSay(MAYA_ID, L.look);
    await cut.say(L.how);
    await cut.npcSay(MAYA_ID, L.work);
    cut.give(GNAT_ITEM_ID);
    await cut.npcSay(MAYA_ID, L.snip);
    cut.receive(DRONE_ITEM_ID);
    await cut.npcSay(MAYA_ID, L.test);
    await Promise.all([
      cut.walk([TEST_SPOTS.player]),
      cut.npcWalk(MAYA_ID, TEST_SPOTS.maya),
    ]);
    cut.face("left");
    await cut.say(L.go);
    cut.effect(DRONE_EFFECT);
    await cut.wait(ZAP_MS);
    await cut.voice(L.zap, DRONE_VOICE, 0x45e6e6);
    await cut.npcSay(MAYA_ID, L.hit);
    await cut.npcSay(MAYA_ID, L.pocket);
    await cut.say(L.ok);
  },
  end(host) {
    host.removeItem(GNAT_ITEM_ID);
    host.addItem(DRONE_ITEM_ID);
    host.setFlag(GNAT_FLAGS.drone, true);
  },
};

const K7 = "shopkeeper";

/** Show K-7 the drone (or the voucher, while carrying the drone). */
export const K7_DRONE_SCENE: CutsceneScript = {
  name: "k7-drone",
  async play(cut) {
    const L = K7_DRONE_LINES;
    await cut.npcSay(K7, L.detect);
    await cut.npcSay(K7, L.credit);
    await cut.say(L.you);
    await cut.npcSay(K7, L.punch);
  },
  end(host) {
    host.setFlag(voucherFlag("drone"), true);
  },
};

/** K-7 just says a line (the drone too early, or again). */
export const k7Says = (line: string): CutsceneScript => ({
  name: "k7-drone-line",
  async play(cut) {
    await cut.npcSay(K7, line);
  },
  end() {},
});

/** What K-7 does when shown the drone, by what has been redeemed. */
export function k7DroneScene(redeemed: readonly string[]): CutsceneScript {
  if (!redeemed.includes("chip")) return k7Says(K7_DRONE_LINES.first);
  if (redeemed.includes("drone")) return k7Says(K7_DRONE_LINES.done);
  return K7_DRONE_SCENE;
}

/** What taking a pill does: the line, and whether he is drowsy after it. */
export function takePill(flag: (key: string) => unknown): {
  line: string;
  drowsy: boolean;
} {
  if (flag(GNAT_FLAGS.caught) === true)
    return { line: GNAT_LINES.plainPill, drowsy: false };
  if (flag(GNAT_FLAGS.drowsy) === true)
    return { line: GNAT_LINES.anotherPill, drowsy: true };
  return { line: GNAT_LINES.pill, drowsy: true };
}
