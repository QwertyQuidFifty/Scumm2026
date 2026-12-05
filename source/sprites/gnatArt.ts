/**
 * Pixel art for the gnats: a tiny drone seen from the side, with two wings,
 * a red eye and a needle. Asleep (the item, and lying in the street) its
 * eye is shut. Maya's drone is the same gnat with a cyan eye and a collar.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";

const PALETTE: Record<string, PixelArtColour> = {
  o: { color: 0x14161c, alpha: 1 }, // outline
  B: { color: 0x8a94a4, alpha: 1 }, // body
  b: { color: 0x565f6e, alpha: 1 }, // body shade
  W: { color: 0xd6e6f4, alpha: 0.85 }, // wing
  w: { color: 0x93a9bd, alpha: 0.85 }, // wing shade
  e: { color: 0x22262e, alpha: 1 }, // shut eye
  n: { color: 0xe8ecf2, alpha: 1 }, // needle
  E: { color: 0x45e6e6, alpha: 1 }, // the drone's eye
  P: { color: 0xff4fa0, alpha: 1 }, // the drone's collar
};

// prettier-ignore
const GNAT = [
  "....WW..WW....",
  "...WWw.WWw....",
  "...Www.Www....",
  "....ww.ww.....",
  "..ooooooooo...",
  ".oBBBBBBBBBo..",
  "oBBBBBBBeeBo..",
  "oBBBBBBBBBBonn",
  ".obbbbbbbbbo..",
  "..ooooooooo...",
  "...o..o..o....",
];

// prettier-ignore
const DRONE = [
  "...WWW..WWW...",
  "..WWWw.WWWw...",
  "...Www.Www....",
  "....ww.ww.....",
  "..oooooooooo..",
  ".oBBBPBBBBBBo.",
  "oBBBBPBBEEEBBo",
  "oBBBBPBBEEEBBo",
  ".obbbPbbbbbbo.",
  "..oooooooooo..",
  "...o..o..o....",
];

const art = (rows: string[], pixelSize: number): PixelArtImage => ({
  x: 0,
  y: 0,
  pixelSize,
  rows: [...rows],
  palette: PALETTE,
});

export const GNAT_COLS = GNAT[0].length;
export const GNAT_ROWS = GNAT.length;

export const buildGnatArt = (pixelSize = 4) => art(GNAT, pixelSize);
export const buildDroneArt = (pixelSize = 4) => art(DRONE, pixelSize);
