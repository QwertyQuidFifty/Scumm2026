/**
 * Paints scenery props in the style of the backgrounds, rather than the
 * characters': no black outlines, shading that is dithered between a few
 * levels, and the light of the place baked in (a dim ambient colour, a key
 * light from one side, maybe a rim of neon). The result is ordinary pixel
 * art, so it overlays like the door art does.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { PixelArtColour, PixelArtImage } from "../overlays/openDoorway.ts";
import { bayerThreshold } from "./dither.ts";

export type Rgb = [number, number, number];

export const rgb = (c: number): Rgb => [
  (c >> 16) & 255,
  (c >> 8) & 255,
  c & 255,
];

/** The light a prop stands in. Colours are what white would look like. */
export interface PropLight {
  /** Shadowed surfaces. */
  ambient: number;
  /** Surfaces facing the key light. */
  key: number;
}

/** Surface colour under the light: `lit` 0 is in shadow, 1 faces the key. */
export function litColour(base: number, light: PropLight, lit: number): Rgb {
  const b = rgb(base);
  const a = rgb(light.ambient);
  const k = rgb(light.key);
  return b.map((v, i) => {
    const l = a[i] + (k[i] - a[i]) * lit;
    return Math.min(255, (v * l) / 255);
  }) as Rgb;
}

/** A paint cell: a colour (with alpha), or nothing. */
type Cell = { c: Rgb; a: number } | null;

/** Pick between levels with ordered dithering: `t` in [0, 1]. */
export function dithered(t: number, levels: number, x: number, y: number) {
  const v = Math.max(0, Math.min(1, t)) * (levels - 1);
  const lo = Math.floor(v);
  return Math.min(levels - 1, v - lo > bayerThreshold(x, y) ? lo + 1 : lo);
}

const CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&*+,-/:;<=>?@^_~";

export class PropCanvas {
  readonly width: number;
  readonly height: number;
  private readonly cells: Cell[][];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.cells = Array.from({ length: height }, () =>
      Array<Cell>(width).fill(null),
    );
  }

  set(x: number, y: number, c: Rgb, a = 1): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.cells[y][x] = { c, a };
  }

  /** Paint a surface: `lit(x, y)` says how much it faces the key light. */
  surface(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    base: number,
    light: PropLight,
    lit: (x: number, y: number) => number,
    levels = 4,
  ): void {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const level = dithered(lit(x, y), levels, x, y) / (levels - 1);
        this.set(x, y, litColour(base, light, level));
      }
    }
  }

  /** Something that gives off its own light (a screen, an LED). */
  glow(x: number, y: number, colour: number): void {
    this.set(x, y, rgb(colour));
  }

  /** Darken what's painted, e.g. along an edge or in a crack. */
  darken(x: number, y: number, by: number): void {
    const cell = this.cells[y]?.[x];
    if (!cell) return;
    cell.c = cell.c.map((v) => v * (1 - by)) as Rgb;
  }

  /** A soft shadow on the ground (only where nothing is painted). */
  shadow(x0: number, x1: number, y: number, alpha: number): void {
    for (let x = x0; x <= x1; x++) {
      if (!this.cells[y]?.[x]) this.set(x, y, [0, 0, 8], alpha);
    }
  }

  /** As pixel art, top-left at (x, y), each cell `pixelSize` units. */
  toArt(x: number, y: number, pixelSize: number): PixelArtImage {
    const palette: Record<string, PixelArtColour> = {};
    const keys = new Map<string, string>();
    // 32 steps per channel keeps the palette small enough for one-letter keys.
    const q = (v: number) => Math.min(255, Math.round(v / 8) * 8);
    const rows = this.cells.map((row) =>
      row
        .map((cell) => {
          if (!cell) return ".";
          const [r, g, b] = cell.c.map(q);
          const id = `${r},${g},${b},${cell.a}`;
          let key = keys.get(id);
          if (!key) {
            key = CHARS[keys.size];
            if (!key) throw new Error("too many colours for one prop");
            keys.set(id, key);
            palette[key] = { color: (r << 16) | (g << 8) | b, alpha: cell.a };
          }
          return key;
        })
        .join(""),
    );
    return { x, y, pixelSize, rows, palette };
  }
}
