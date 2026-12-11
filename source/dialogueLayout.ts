/**
 * How big the speech choices are. With a mouse they're as they always
 * were. On touch screens the text is bigger and rows are taller, long
 * choices wrap, and if they'd take up too much of the screen the text
 * shrinks until they fit.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface ChoiceStyle {
  fontSize: number;
  /** Space between rows, on top of the text's own height. */
  rowGap: number;
  /** Wrap long choices (touch) or leave them on one line (mouse). */
  wrap: boolean;
}

export const MOUSE_CHOICES: ChoiceStyle = {
  fontSize: 24,
  rowGap: 1,
  wrap: false,
};
export const TOUCH_FONT = { largest: 34, smallest: 24, step: 2 } as const;
export const TOUCH_ROW_GAP = 20;

/** The most of the game's height the choices may take on touch screens. */
export const TOUCH_MAX_SHARE = 0.6;

/**
 * The touch style that fits: the largest font whose rows, measured by
 * `heightAt(fontSize)`, fit in the space.
 */
export function touchChoices(
  heightAt: (fontSize: number) => number,
  gameHeight: number,
): ChoiceStyle {
  const room = gameHeight * TOUCH_MAX_SHARE;
  let fontSize: number = TOUCH_FONT.largest;
  while (fontSize > TOUCH_FONT.smallest && heightAt(fontSize) > room) {
    fontSize -= TOUCH_FONT.step;
  }
  return { fontSize, rowGap: TOUCH_ROW_GAP, wrap: true };
}

/** Which row a y (in the choices' own coordinates) is on, or -1. */
export function rowAt(tops: number[], heights: number[], y: number): number {
  return tops.findIndex((top, i) => y >= top && y < top + heights[i]);
}
