/**
 * The bouncer on the bar door. Only chipped people get in: without the ID
 * chip (from K-7, for the voucher) he turns the player away, and he can
 * tell exactly what the player is. The first time the player comes back
 * chipped, he scans him and lets him through; after that the player walks
 * straight in.
 *
 * No runtime dependencies, so it can be checked in Node.
 */
import type { CutsceneScript } from "../cutscene/Cutscene.ts";

export const BOUNCER_ID = "bouncer";

/** Set once the bouncer has scanned the chipped player in. */
export const BOUNCER_LET_IN_FLAG = "bouncer_let_in";

export const BOUNCER_LINES = {
  holdIt: "Hold it. *beep*",
  noChip: "...Nothing. No chip, no ID, no entry.",
  reboot:
    "Another reboot. The labs love dumping you lot on this street. Never figured out why.",
  roughNight: "Reboot? I've just had a rough night.",
  getChipped: "Sure you have, smoothskin. Get chipped, then come back.",
  scanned: "Generic ID. Barely a person, but it'll do. In you go.",
};

/** What happens when the player walks into the bar door. */
export type BarDoorOutcome = "refuse" | "scan" | "enter";

export function barDoorOutcome(
  chipped: boolean,
  letIn: boolean,
): BarDoorOutcome {
  if (!chipped) return "refuse";
  return letIn ? "enter" : "scan";
}

/** No chip: the bouncer turns the player away. */
export const BOUNCER_REFUSE_SCENE: CutsceneScript = {
  name: "bouncer-refuse",
  async play(cut) {
    const L = BOUNCER_LINES;
    cut.face("right");
    await cut.npcSay(BOUNCER_ID, L.holdIt);
    await cut.npcSay(BOUNCER_ID, L.noChip);
    await cut.npcSay(BOUNCER_ID, L.reboot);
    await cut.say(L.roughNight);
    await cut.npcSay(BOUNCER_ID, L.getChipped);
  },
  end() {},
};

/** Chipped, first time: the bouncer scans the player and lets him in. */
export const BOUNCER_SCAN_SCENE: CutsceneScript = {
  name: "bouncer-scan",
  async play(cut) {
    cut.face("right");
    await cut.npcSay(BOUNCER_ID, BOUNCER_LINES.holdIt);
    await cut.npcSay(BOUNCER_ID, BOUNCER_LINES.scanned);
    cut.setFlag(BOUNCER_LET_IN_FLAG, true);
  },
  end(host) {
    host.setFlag(BOUNCER_LET_IN_FLAG, true);
  },
};
