/**
 * Operating the restroom from the LooV, its virtual instance: the lights,
 * the flush, the hand dryer and the air freshener all do something, and
 * the courier's avatar (holed up by stall 2) doesn't enjoy most of it.
 *
 * Then there's NUKE: the deep clean, for hot messes, which sterilises the
 * restroom and everything in it. It needs admin rights the player hasn't
 * got, so it never goes off, but once he has seen or tried it he knows
 * about it (NUKE_KNOWN_FLAG), and the courier knows he knows.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";
import type { ActionType } from "../CommandPanel";
import { COURIER_AVATAR_ID } from "./courier.ts";
import {
  VR_LAYOUT,
  vrMidX,
  vrRowBottom,
  type VrRect,
} from "../stages/vrRestroomLayout.ts";
import { NUKE_LOOK, VR_OBJECTS } from "../stages/vrRestroomStage.ts";

/** Set once he has looked at or tried the NUKE console. */
export const NUKE_KNOWN_FLAG = "nuke_known";

/** The room goes dark for a moment (Game dims the scene). */
export const LIGHTS_OUT_EFFECT = "looverse-lights-out";
export const LIGHTS_OUT_MS = 1600;

const SOUND = 0x9ad0ff;
const SYSTEM = 0x45e6e6;
const WARNING = 0xff5a7a;

/** A caption just above a fitting. */
const above = (r: VrRect) => ({ x: vrMidX(r), y: vrRowBottom(r.y0) - 12 });

export const LIGHTS_LINES = {
  click: "*click*",
  dark: "HEY! Who turned the lights off? I can't see my own visor!",
  back: "*the lights come back on, slightly pinker than before*",
} as const;

export const FLUSH_LINES = {
  flush: "*a sparkly FLUSH*",
  avatar:
    "Careful! They're all on the same pipe. The real ones, I mean. My feet are in there.",
} as const;

export const DRYER_LINES = {
  roar: "*the smiley hand dryer ROARS*",
  avatar: "Do you MIND? I'm trying to hide in here. Quietly.",
} as const;

export const FRESHENER_LINES = {
  spray: "*pssssht* LAVENDER BREEZE!",
  avatar: "*cough* That's not lavender. That's not even a colour.",
} as const;

export const NUKE_LINES = {
  press: "Let's see what the big red button does.",
  locked: "DEEP CLEAN REQUIRES ADMIN RIGHTS. YOUR RIGHTS: GUEST.",
  // Short enough to stay clear of the banner above the console.
  warning: "NUKE STERILISES THE ROOM AND EVERYTHING IN IT.",
  everything: "Everything in it. Interesting.",
  avatar:
    "Don't touch that! ...Not that it works for you. You'd need admin. Which you haven't got. Right?",
  again: "GUEST. STILL GUEST.",
} as const;

const lightsScene: CutsceneScript = {
  name: "looverse-lights",
  async play(cut) {
    const L = LIGHTS_LINES;
    await cut.voice(L.click, above(VR_LAYOUT.lightSwitch), SOUND);
    cut.effect(LIGHTS_OUT_EFFECT);
    await cut.npcSay(COURIER_AVATAR_ID, L.dark);
    await cut.voice(L.back, above(VR_LAYOUT.lightSwitch), SOUND);
  },
  end() {},
};

/** A fitting doing its thing, then the courier's avatar complaining. */
const fittingScene = (
  name: string,
  rect: VrRect,
  lines: { avatar: string } & Record<string, string>,
  sound: string,
): CutsceneScript => ({
  name,
  async play(cut) {
    await cut.voice(sound, above(rect), SOUND);
    await cut.npcSay(COURIER_AVATAR_ID, lines.avatar);
  },
  end() {},
});

/** Trying NUKE: refused, and now he knows what it would do. */
export function nukeScene(known: boolean): CutsceneScript {
  const L = NUKE_LINES;
  const at = above(VR_LAYOUT.nuke);
  if (known) {
    return {
      name: "looverse-nuke-again",
      async play(cut) {
        await cut.voice(L.again, at, SYSTEM);
      },
      end() {},
    };
  }
  return {
    name: "looverse-nuke",
    async play(cut) {
      await cut.say(L.press);
      await cut.voice(L.locked, at, SYSTEM);
      cut.setFlag(NUKE_KNOWN_FLAG, true);
      await cut.voice(L.warning, at, WARNING);
      await cut.say(L.everything);
      await cut.npcSay(COURIER_AVATAR_ID, L.avatar);
    },
    end(host) {
      host.setFlag(NUKE_KNOWN_FLAG, true);
    },
  };
}

/** Looking at NUKE: he reads the label, and now he knows. */
export const NUKE_LOOK_SCENE: CutsceneScript = {
  name: "looverse-nuke-look",
  async play(cut) {
    cut.setFlag(NUKE_KNOWN_FLAG, true);
    await cut.say(NUKE_LOOK);
  },
  end(host) {
    host.setFlag(NUKE_KNOWN_FLAG, true);
  },
};

/**
 * What doing something to a LooV fitting plays, if anything (other
 * verbs fall back to the usual lines).
 */
export function looverseScene(
  objectId: string,
  action: ActionType,
  flag: (key: string) => unknown,
): CutsceneScript | undefined {
  const known = flag(NUKE_KNOWN_FLAG) === true;
  if (objectId === VR_OBJECTS.nuke) {
    if (action === "look") return known ? undefined : NUKE_LOOK_SCENE;
    return action === "use" ? nukeScene(known) : undefined;
  }
  if (action !== "use") return undefined;
  switch (objectId) {
    case VR_OBJECTS.lightSwitch:
      return lightsScene;
    case VR_OBJECTS.stallOne:
      return fittingScene(
        "looverse-flush",
        VR_LAYOUT.stallOne,
        FLUSH_LINES,
        FLUSH_LINES.flush,
      );
    case VR_OBJECTS.dryer:
      return fittingScene(
        "looverse-dryer",
        VR_LAYOUT.dryer,
        DRYER_LINES,
        DRYER_LINES.roar,
      );
    case VR_OBJECTS.freshener:
      return fittingScene(
        "looverse-freshener",
        VR_LAYOUT.freshener,
        FRESHENER_LINES,
        FRESHENER_LINES.spray,
      );
  }
  return undefined;
}
