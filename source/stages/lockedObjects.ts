/**
 * Objects can be locked behind a story flag (`requiresFlag`), so a place
 * only appears once the story unlocks it (places on the overworld map).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { InteractiveObjectData } from "../InteractiveObject";

/** The objects to put in a room, given which flags are set. */
export function unlockedObjects(
  objects: InteractiveObjectData[],
  hasFlag: (key: string) => boolean,
): InteractiveObjectData[] {
  return objects.filter((o) => !o.requiresFlag || hasFlag(o.requiresFlag));
}
