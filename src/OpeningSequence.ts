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
 * Just the script's positions, lines and timings, so they can be checked in
 * Node; Game plays it (Game.playOpeningSequence).
 */
import type { Position } from "./types";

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
