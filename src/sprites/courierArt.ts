/**
 * Art for the courier puzzle. The props in the scenes (the delivery crate
 * on its dolly, the hand dryer's service socket, K-7's bowl of free
 * samples) are painted like the backgrounds: on their 4-unit pixel grid,
 * with no outlines, dithered shading, and the light of where they stand
 * (pink neon in the navy street, warm brick in the bar, the red counter
 * glow in the dark shop). The coupler's inventory icon is drawn like the
 * other icons.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";
import { PropCanvas, type PropLight } from "./propPainter.ts";

/** The backgrounds' pixel size, in game units. */
export const PROP_PIXEL = 4;

/** Up the street from the bar door: dark violet, faint pink from the sign. */
const STREET: PropLight = { ambient: 0x2a2458, key: 0xa04888 };
/** The bar wall by the restroom: warm brick, lamp light from the left. */
const BAR: PropLight = { ambient: 0x704050, key: 0xffc890 };
/** K-7's counter: dark navy, lit red from the counter top. */
const SHOP: PropLight = { ambient: 0x283470, key: 0xff6a50 };

const WOOD = 0xa07e5c;
const METAL = 0xa8b0c0;
const CHROME = 0xd0d8e4;

export const CRATE_COLS = 20;
export const CRATE_ROWS = 18;

/** The crate, its dolly's wheel on the ground at `foot` (smaller pixels draw it further away). */
export function buildCrateArt(
  open: boolean,
  foot: { x: number; y: number },
  pixelSize = PROP_PIXEL,
): PixelArtImage {
  const p = new PropCanvas(CRATE_COLS, CRATE_ROWS);
  const L = STREET;

  // Dolly handle up the right, with a grip at the top.
  p.surface(18, 1, 18, 15, METAL, L, (_x, y) => 0.75 - y * 0.03);
  p.surface(19, 1, 19, 15, METAL, L, () => 0.15);
  p.surface(17, 0, 19, 0, METAL, L, () => 0.9);

  if (open) {
    // The lid, propped against the handle.
    p.surface(14, 0, 17, 1, WOOD, L, (x) => 0.5 + (x - 14) * 0.12);
    p.surface(15, 2, 17, 2, WOOD, L, () => 0.25);
  }

  // Top (lit by the neon), front (planks), right side (in its shadow).
  if (open) {
    p.surface(1, 4, 14, 5, 0x302040, L, () => 0.05, 2); // dark inside
  } else {
    p.surface(1, 4, 14, 5, WOOD, L, (x) => 0.7 + x * 0.02);
  }
  p.surface(0, 6, 15, 14, WOOD, L, (x, y) => 0.55 - (y - 6) * 0.04 + x * 0.01);
  p.surface(16, 5, 17, 14, WOOD, L, () => 0.18);
  for (let x = 0; x <= 15; x++) {
    for (const y of [8, 11]) p.darken(x, y, 0.45); // gaps between planks
    p.darken(x, 14, 0.35); // shade at the bottom
  }
  for (let y = 6; y <= 14; y++) p.darken(0, y, 0.25);

  // Metal corners.
  for (const [x, y] of [
    [0, 6],
    [15, 6],
    [0, 14],
    [15, 14],
  ])
    p.surface(x, y, x, y, METAL, L, () => 0.6);

  // The lock: a dark box with a cyan screen. Faded stencilling.
  p.surface(10, 9, 13, 10, 0x2a2e38, L, () => 0.3);
  p.glow(11, 9, 0x45e6e6);
  p.glow(12, 9, 0x2fb0b8);
  for (const x of [2, 4, 5, 7]) p.surface(x, 7, x, 7, 0xd8d8d0, L, () => 0.35);

  if (open) {
    // Chrome left arms poking out, catching the pink.
    for (const [x, top] of [
      [3, 1],
      [6, 0],
      [7, 2],
      [11, 1],
    ]) {
      p.surface(x, top, x, 3, CHROME, L, (_x, y) => 0.95 - (y - top) * 0.2);
      p.surface(x + 1, top + 1, x + 1, 3, CHROME, L, () => 0.3);
    }
  }

  // Base plate, wheel and shadow.
  p.surface(0, 15, 19, 15, METAL, L, (x) => 0.35 + x * 0.02);
  p.surface(16, 16, 18, 17, 0x34363e, L, () => 0.2, 2);
  p.surface(17, 16, 17, 16, METAL, L, () => 0.8);
  p.shadow(0, 15, 16, 0.45);
  p.shadow(1, 14, 17, 0.25);

  return p.toArt(
    foot.x - (CRATE_COLS * pixelSize) / 2,
    foot.y - CRATE_ROWS * pixelSize,
    pixelSize,
  );
}

/** The dryer's service socket, top-left at `at` (on the bar's grid). */
export function buildSocketArt(
  plugged: boolean,
  at: { x: number; y: number },
): PixelArtImage {
  const p = new PropCanvas(5, plugged ? 9 : 7);
  const L = BAR;
  p.surface(0, 0, 4, 6, 0xa08868, L, (x, y) => 0.6 - y * 0.05 - x * 0.06);
  for (let x = 0; x <= 4; x++)
    p.surface(x, 0, x, 0, 0xffd23a, L, () => (x % 2 ? 0.2 : 0.7));
  for (let y = 1; y <= 6; y++) p.darken(4, y, 0.35);
  for (let x = 0; x <= 4; x++) p.darken(x, 6, 0.35);
  if (!plugged) {
    for (const [x, y] of [
      [1, 2],
      [3, 2],
      [1, 4],
      [3, 4],
    ])
      p.set(x, y, [30, 14, 18]);
  } else {
    // The pink coupler, its light on, and its cable hanging down.
    p.surface(
      1,
      2,
      3,
      4,
      0xff5aa8,
      L,
      (x, y) => 0.75 - (x - 1) * 0.2 - (y - 2) * 0.1,
    );
    p.glow(2, 3, 0x6af0f0);
    for (let y = 5; y <= 8; y++) p.set(2, y, [34, 22, 28]);
  }
  return p.toArt(at.x, at.y, PROP_PIXEL);
}

/** K-7's bowl of samples, its bottom-centre at `foot`. */
export function buildBowlArt(foot: { x: number; y: number }): PixelArtImage {
  const p = new PropCanvas(15, 8);
  const L = SHOP;
  // Couplers heaped in the bowl, their lights on.
  const leds = [0xff5aa8, 0x6ae66a, 0x45e6e6, 0xffd23a];
  [2, 4, 6, 8].forEach((x, i) => {
    p.surface(x, 3, x + 1, 3, 0x6a5a78, L, () => 0.5);
    p.glow(x, 2, leds[i]);
  });
  // The bowl: lit from the counter below, darker towards its middle.
  p.surface(1, 4, 10, 4, METAL, L, (x) => 0.75 - Math.abs(x - 5.5) * 0.05);
  p.surface(1, 5, 10, 5, METAL, L, () => 0.45);
  p.surface(2, 6, 9, 6, METAL, L, () => 0.7);
  // The FREE card, propped on the right.
  p.surface(11, 0, 13, 4, 0xe8e4d8, L, (_x, y) => 0.35 + y * 0.08);
  p.set(12, 1, [150, 40, 40]);
  p.set(12, 2, [150, 40, 40]);
  p.surface(12, 5, 12, 6, METAL, L, () => 0.4);
  p.shadow(2, 10, 7, 0.4);
  return p.toArt(
    foot.x - (15 * PROP_PIXEL) / 2,
    foot.y - 8 * PROP_PIXEL,
    PROP_PIXEL,
  );
}

// The coupler's inventory icon, drawn like the other icons.
const ICON_PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x14161c, alpha: 1 },
  C: { color: 0xff4fa0, alpha: 1 },
  c: { color: 0xb02a6a, alpha: 1 },
  E: { color: 0x45e6e6, alpha: 1 },
  A: { color: 0xb8c0cc, alpha: 1 },
  K: { color: 0x22262e, alpha: 1 },
};

// prettier-ignore
const COUPLER = [
  "......oo......",
  ".....oCCo.....",
  "....oCECco....",
  "....oCCCco....",
  "....oCCCco....",
  ".....oooo.....",
  "......oo......",
  "......AA......",
  ".....oKKo.....",
  "....oK..Ko....",
  "...oK....Ko...",
  "..oK......Koo.",
];

export const buildCouplerArt = (pixelSize = 4): PixelArtImage => ({
  x: 0,
  y: 0,
  pixelSize,
  rows: [...COUPLER],
  palette: ICON_PALETTE,
});
