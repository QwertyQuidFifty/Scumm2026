/**
 * A 3x5 pixel font: the blocky lettering the LooV is written in, shared by
 * the room's art generator and the screens drawn over it at runtime.
 * Each glyph is five rows of three cells, "X" for a lit pixel.
 */
export const PIXEL_FONT: Record<string, readonly string[]> = {
  A: [".X.", "X.X", "XXX", "X.X", "X.X"],
  B: ["XX.", "X.X", "XX.", "X.X", "XX."],
  C: [".XX", "X..", "X..", "X..", ".XX"],
  D: ["XX.", "X.X", "X.X", "X.X", "XX."],
  E: ["XXX", "X..", "XX.", "X..", "XXX"],
  F: ["XXX", "X..", "XX.", "X..", "X.."],
  G: [".XX", "X..", "X.X", "X.X", ".XX"],
  H: ["X.X", "X.X", "XXX", "X.X", "X.X"],
  I: ["XXX", ".X.", ".X.", ".X.", "XXX"],
  J: ["..X", "..X", "..X", "X.X", ".X."],
  K: ["X.X", "X.X", "XX.", "X.X", "X.X"],
  L: ["X..", "X..", "X..", "X..", "XXX"],
  M: ["X.X", "XXX", "XXX", "X.X", "X.X"],
  N: ["XX.", "X.X", "X.X", "X.X", "X.X"],
  O: [".X.", "X.X", "X.X", "X.X", ".X."],
  P: ["XX.", "X.X", "XX.", "X..", "X.."],
  Q: [".X.", "X.X", "X.X", "XXX", ".XX"],
  R: ["XX.", "X.X", "XX.", "X.X", "X.X"],
  S: [".XX", "X..", ".X.", "..X", "XX."],
  T: ["XXX", ".X.", ".X.", ".X.", ".X."],
  U: ["X.X", "X.X", "X.X", "X.X", "XXX"],
  V: ["X.X", "X.X", "X.X", "X.X", ".X."],
  W: ["X.X", "X.X", "X.X", "XXX", "X.X"],
  X: ["X.X", "X.X", ".X.", "X.X", "X.X"],
  Y: ["X.X", "X.X", ".X.", ".X.", ".X."],
  Z: ["XXX", "..X", ".X.", "X..", "XXX"],
  "0": ["XXX", "X.X", "X.X", "X.X", "XXX"],
  "1": [".X.", "XX.", ".X.", ".X.", "XXX"],
  "2": ["XX.", "..X", ".X.", "X..", "XXX"],
  "3": ["XX.", "..X", ".X.", "..X", "XX."],
  "4": ["X.X", "X.X", "XXX", "..X", "..X"],
  "5": ["XXX", "X..", "XX.", "..X", "XX."],
  "6": [".XX", "X..", "XXX", "X.X", "XXX"],
  "7": ["XXX", "..X", ".X.", ".X.", ".X."],
  "8": ["XXX", "X.X", "XXX", "X.X", "XXX"],
  "9": ["XXX", "X.X", "XXX", "..X", "XX."],
  ".": ["...", "...", "...", "...", ".X."],
  ",": ["...", "...", "...", ".X.", "X.."],
  "!": [".X.", ".X.", ".X.", "...", ".X."],
  "?": ["XX.", "..X", ".X.", "...", ".X."],
  "'": [".X.", ".X.", "...", "...", "..."],
  ":": ["...", ".X.", "...", ".X.", "..."],
  "-": ["...", "...", "XXX", "...", "..."],
  "+": ["...", ".X.", "XXX", ".X.", "..."],
  "/": ["..X", "..X", ".X.", "X..", "X.."],
  "*": ["X.X", ".X.", "X.X", "...", "..."],
  $: [".XX", "XX.", ".X.", ".XX", "XX."],
  "%": ["X.X", "..X", ".X.", "X..", "X.X"],
  " ": ["...", "...", "...", "...", "..."],
};

/** Glyph cell width plus one column of spacing. */
export const PIXEL_ADVANCE = 4;
export const PIXEL_GLYPH_H = 5;

/** Width of a line of text in the pixel font, in pixels. */
export const pixelTextWidth = (text: string): number =>
  text.length === 0 ? 0 : text.length * PIXEL_ADVANCE - 1;

/**
 * The lit pixels of a line of text, relative to its top left corner.
 * Unknown characters come out as spaces.
 */
export function pixelTextCells(text: string): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  [...text].forEach((ch, i) => {
    const glyph = PIXEL_FONT[ch.toUpperCase()] ?? PIXEL_FONT[" "];
    glyph.forEach((row, gy) =>
      [...row].forEach((p, gx) => {
        if (p === "X") cells.push([i * PIXEL_ADVANCE + gx, gy]);
      }),
    );
  });
  return cells;
}
