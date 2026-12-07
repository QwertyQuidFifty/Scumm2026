/**
 * Where to put a name shown at the cursor (the map's place names, like
 * Monkey Island's map): centred just above the pointer, nudged to stay
 * fully inside the game area.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Gap between the bottom of the name and the pointer. */
export const LABEL_GAP = 14;

/**
 * Top-left corner for a label of the given size over a cursor at (x, y),
 * kept within `bounds`. Too near the top, it goes below the pointer.
 */
export function placeCursorLabel(
  cursor: { x: number; y: number },
  size: { width: number; height: number },
  bounds: Box,
): { x: number; y: number } {
  const x = Math.min(
    bounds.x1 - size.width,
    Math.max(bounds.x0, cursor.x - size.width / 2),
  );
  let y = cursor.y - LABEL_GAP - size.height;
  if (y < bounds.y0) y = cursor.y + LABEL_GAP * 2;
  y = Math.min(bounds.y1 - size.height, Math.max(bounds.y0, y));
  return { x: Math.round(x), y: Math.round(y) };
}

/** A place's name as a label: capitalised ("the Haven" → "The Haven"). */
export function labelText(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}
