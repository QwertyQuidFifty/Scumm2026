/**
 * Walking into a room, as in the LucasArts games: after a stage change the
 * player appears a little outside where they'll stand (in the distance, or
 * just below the bottom of the screen) and walks the last few steps in.
 *
 * It is a short cutscene, so it can be skipped with Esc, and the game
 * doesn't autosave until the player stands where they belong.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";
import type { CutsceneScript, Facing } from "./Cutscene.ts";

export function walkInScene(
  from: Position,
  to: Position,
  facing?: Facing,
): CutsceneScript {
  return {
    name: "walk in",
    async play(cut) {
      cut.place(from); // before the room is shown
      await cut.walk([to]);
    },
    end(host) {
      host.placePlayer(to);
      if (facing) host.facePlayer(facing);
    },
  };
}

/** Where the player is put when the room appears, for a walk-in. */
export function walkInStart(transition: {
  walkInFrom?: Position;
  targetPosition?: Position;
}): Position | undefined {
  return transition.targetPosition ? transition.walkInFrom : undefined;
}
