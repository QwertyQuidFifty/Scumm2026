/**
 * Playing by touch: there's no hover, no right-click and no Esc.
 *
 * - With Walk selected and nothing in hand, the first tap on something
 *   "arms" it (its name shows and its default verb lights, as a hover
 *   would), and a second tap on the same thing does the default action,
 *   as a right-click would. Anything else is an ordinary click, including
 *   things whose default is to walk there (exits, places on the map):
 *   a tap does that straight away.
 * - Whether to lay the game out for touch follows the last pointer used,
 *   starting from whether the device's main pointer is coarse.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

/** What a tap should do. */
export type TapOutcome = "arm" | "act" | "click";

/**
 * @param armed what the last tap armed, if anything
 * @param target what's under this tap, if anything
 * @param verbChosen a verb other than Walk is selected, or an item is held
 * @param walksThere the target's default action is Walk
 */
export function tapOutcome(
  armed: unknown,
  target: unknown,
  verbChosen: boolean,
  walksThere = false,
): TapOutcome {
  if (verbChosen || walksThere || target === undefined) return "click";
  return target === armed ? "act" : "arm";
}

/** Does this pointer type mean a finger (or stylus) rather than a mouse? */
export const isTouchPointer = (pointerType: string): boolean =>
  pointerType === "touch" || pointerType === "pen";

let touchUi =
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(pointer: coarse)").matches;

/** Note the pointer just used (pointerdown). */
export function noteInput(pointerType: string): void {
  if (pointerType) touchUi = isTouchPointer(pointerType);
}

/** Lay the game out for fingers? */
export const isTouchUi = (): boolean => touchUi;
