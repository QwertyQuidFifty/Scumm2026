/**
 * The opening sequence. The player stands in the open cryptic door on the
 * right of the street, facing left, coughing:
 *
 *   Player: "*cough cough* Where..?"
 *   Voice (inside the door): "Don't worry 'bout that. Give this to the unit
 *     in the shop, it'll take care of the rest."  (hands over the package)
 *   The player walks out to the left, then turns back to the door.
 *   Player: "But..."
 *   The door shuts. The player turns to face the street.
 *
 * The script runs on the cutscene runner (cutscene/Cutscene.ts); Game
 * starts it when the game loads. No runtime dependencies, so it can be
 * checked in Node.
 */
import type { Position } from "./types";
import type { CutsceneScript } from "./cutscene/Cutscene.ts";
import { CRYPTIC_DOOR_OVERLAY_ID } from "./overlays/crypticDoorway.ts";
import { PACKAGE_ITEM_ID } from "./items/package.ts";

export const OPENING = {
  /** Where the player starts: just out in front of the doorway, a little
   * down the step, so they are a bit bigger on screen. */
  doorway: { x: 908, y: 700 } as Position,
  /**
   * Straight out to the left along the door's step, only sideways, so the
   * player doesn't change size as they leave.
   */
  stepOut: [{ x: 846, y: 700 }] as Position[],
  /** Standing in the doorway, coughing, before speaking. */
  inDoorwayMs: 700,
  whereLine: "*cough cough* Where..?",
  voiceLine:
    "Don't worry 'bout that. Give this to the unit in the shop, it'll take care of the rest.",
  /** The voice's captions: a sickly green, like the glow inside. */
  voiceColor: 0x8ae0a8,
  /** Where the voice's caption goes: over the doorway. */
  voiceAt: { x: 908, y: 520 } as Position,
  /** After walking out, a beat before turning back to the door. */
  turnBackAfterMs: 250,
  butLine: "But...",
  /** After "But...", the door shuts. */
  doorClosesAfterMs: 150,
  /** Then a beat before turning to face the street. */
  faceStreetAfterMs: 600,
};

/** Where the player ends up (also where skipping the sequence puts them). */
export const OPENING_END: Position =
  OPENING.stepOut[OPENING.stepOut.length - 1];

/** The opening, as a cutscene. */
export const OPENING_SCENE: CutsceneScript = {
  name: "opening",
  async play(cut) {
    cut.show(CRYPTIC_DOOR_OVERLAY_ID);
    cut.place(OPENING.doorway);
    cut.face("left"); // the way out
    await cut.wait(OPENING.inDoorwayMs);
    await cut.say(OPENING.whereLine);
    cut.receive(PACKAGE_ITEM_ID); // "Give this to..."
    await cut.voice(OPENING.voiceLine, OPENING.voiceAt, OPENING.voiceColor);
    await cut.walk(OPENING.stepOut);
    await cut.wait(OPENING.turnBackAfterMs);
    cut.face("right"); // back to the door
    await cut.say(OPENING.butLine);
    await cut.wait(OPENING.doorClosesAfterMs);
    cut.hide(CRYPTIC_DOOR_OVERLAY_ID); // the door shuts on them
    await cut.wait(OPENING.faceStreetAfterMs);
    cut.face("down"); // the street
  },
  end(host, skipped) {
    host.hideOverlay(CRYPTIC_DOOR_OVERLAY_ID);
    host.addItem(PACKAGE_ITEM_ID);
    if (skipped) {
      host.placePlayer(OPENING_END);
      host.facePlayer("down");
    }
  },
};
