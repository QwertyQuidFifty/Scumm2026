/**
 * Patches of haze to drift over the overworld map: soft blobs of smog,
 * dithered into whole art pixels so they keep the pixel-art look. The
 * pattern wraps at its edges, so it can scroll forever without a seam.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import { hash } from "./mapLights.ts";

/** 4x4 ordered-dither thresholds, 0..1. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16,
);

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Value noise on a grid of `cells` x `cellsY`, wrapping at the edges. */
function noise(
  x: number,
  y: number,
  cell: number,
  cellsX: number,
  cellsY: number,
  seed: number,
): number {
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = smooth(gx - x0);
  const fy = smooth(gy - y0);
  const v = (i: number, j: number) =>
    hash(
      seed * 7919 + (((i % cellsX) + cellsX) % cellsX),
      ((j % cellsY) + cellsY) % cellsY,
    );
  const top = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * fx;
  const bottom = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * fx;
  return top + (bottom - top) * fy;
}

/** How many thicknesses of haze there are, above clear (0). */
export const HAZE_LEVELS = 3;

/**
 * A haze pattern, width x height art pixels: how thick the haze is at each
 * pixel, from 0 (clear) to HAZE_LEVELS, dithered between levels.
 * `cell` sets the size of the patches; width and height must be multiples
 * of it so the pattern wraps. `cover` (0..1) is roughly how much of the
 * sky is hazy.
 */
export function hazeMask(
  width: number,
  height: number,
  cell: number,
  seed: number,
  cover = 0.4,
): Uint8Array {
  const cellsX = width / cell;
  const cellsY = height / cell;
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Big patches with some smaller wisps on top.
      const n =
        0.7 * noise(x, y, cell, cellsX, cellsY, seed) +
        0.3 * noise(x, y, cell / 2, cellsX * 2, cellsY * 2, seed + 1);
      // Thicker in the middle of a patch, thinning out at its edges.
      const density = Math.max(0, Math.min(1, (n - (1 - cover)) / 0.35));
      const level = Math.floor(
        density * HAZE_LEVELS + BAYER[(y % 4) * 4 + (x % 4)],
      );
      out[y * width + x] = Math.min(HAZE_LEVELS, level);
    }
  }
  return out;
}
