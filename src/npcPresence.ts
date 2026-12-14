/**
 * Who is in a room, and what the player calls them.
 *
 * - People can arrive or leave with the story: an NPC with `requiresFlag`
 *   appears once that flag is set, one with `goneWithFlag` leaves once it
 *   is (Maya moves on once the brush has Jake's parcels, and a preacher
 *   takes her spot).
 * - Until the brush has talked to someone (their met flag), they're shown
 *   by what they look like (`unknownName`: "street vendor", "bartender"),
 *   not by a name he hasn't heard yet.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import { metFlag } from "./DialogueTree.ts";

interface PresenceRules {
  requiresFlag?: string;
  goneWithFlag?: string;
}

/**
 * The people (or objects, or overlays) to put in a room, given which
 * flags are set.
 */
export function presentNPCs<T extends PresenceRules>(
  npcs: T[],
  hasFlag: (key: string) => boolean,
): T[] {
  return npcs.filter(
    (n) =>
      (!n.requiresFlag || hasFlag(n.requiresFlag)) &&
      (!n.goneWithFlag || !hasFlag(n.goneWithFlag)),
  );
}

/** What to call someone: their name once met, until then how they look. */
export function shownName(
  npc: { id: string; name: string; unknownName?: string },
  hasFlag: (key: string) => boolean,
): string {
  if (!npc.unknownName || hasFlag(metFlag(npc.id))) return npc.name;
  return npc.unknownName;
}
