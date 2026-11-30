/**
 * Generator for the bar's background: a wide, side-on room two screens
 * across, drawn as pixel art at the game's 4-unit pixel size (512 x 192
 * art pixels for a 2048 x 768 stage).
 *
 * Left to right: the door back out to the street (with an EXIT sign),
 * a rain-streaked window, the bar itself (JAKE'S neon, a mirrored back bar
 * with lit bottle shelves, the counter with taps and a till, a row of
 * stools, three hanging lamps), a jukebox, two booths under a big window
 * onto the city, and the restroom door.
 *
 * How it is painted:
 * - Every surface has a material: a ramp of colours from dark to light.
 * - Each pixel gets a shade from its shape (bevels, seams, panels), plus
 *   the light falling on it from the lamps; the shade is turned into a
 *   ramp colour with ordered dithering, so gradients read as dithered
 *   bands like the other backgrounds.
 * - Coloured light (neon, the windows, the jukebox) tints nearby pixels
 *   in a dithered mix, so neon spills onto bricks and the floor.
 * - Neon tubes, bottles and windows are emissive: painted directly.
 *
 * Deterministic: the same code always paints the same picture.
 * No runtime dependencies, so it can run and be tested in Node.
 */
import { bayerThreshold, ditherLevel } from "../../src/sprites/dither.ts";

// The code-drawn bar's own layout. (The game now uses a repainted version,
// tools/bar/dither_generated.py, whose positions live in
// src/stages/barLayout.ts.)
export const BAR_W = 512;
export const BAR_H = 192;
/** Game units per art pixel. */
export const BAR_PIXEL = 4;
/** First art row of the floor (the wall meets the floor just above). */
export const FLOOR_Y = 130;

export const BAR_LAYOUT = {
  entrance: { x0: 18, y0: 63, x1: 44, y1: 129 },
  window: { x0: 54, y0: 36, x1: 86, y1: 90 },
  sign: { x0: 152, y0: 21, x1: 250, y1: 38 },
  backBar: { x0: 104, y0: 40, x1: 296, y1: 100 },
  stoolBaseY: 146,
  counter: { x0: 96, y0: 104, x1: 304, y1: 138 },
  jukebox: { x0: 316, y0: 80, x1: 344, y1: 134 },
  bigWindow: { x0: 358, y0: 34, x1: 474, y1: 86 },
  booths: { x0: 358, y0: 96, x1: 472, y1: 134 },
  restroom: { x0: 486, y0: 66, x1: 508, y1: 129 },
};

type Rgb = [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** Material ramps, darkest first. */
const RAMPS = {
  dark: [0x040308, 0x0a0810, 0x12101c, 0x1c1828],
  ceiling: [0x07060e, 0x0e0c1c, 0x18152c, 0x26213e],
  brick: [0x120c1c, 0x1e1228, 0x2e1a36, 0x45263f, 0x60344c],
  mortar: [0x0a0712, 0x140e1e, 0x20172c, 0x30243c],
  wood: [0x0e0810, 0x1c1018, 0x2c1a20, 0x42282a, 0x5e3a32],
  counterTop: [0x140a10, 0x2a1418, 0x4a2420, 0x704030, 0xa86a48],
  counterFront: [0x0c0a14, 0x161424, 0x221e36, 0x302a4a, 0x423a60],
  metal: [0x0e1018, 0x1e222e, 0x343a4a, 0x56607a, 0x8a96b0],
  brass: [0x2a1a08, 0x5a3a12, 0x8a6020, 0xc8963a, 0xf0d080],
  vinyl: [0x1a0610, 0x34081a, 0x58102a, 0x8a1c3c, 0xc03a58],
  floor: [0x0a0810, 0x150f18, 0x221820, 0x32222a, 0x48323a],
  jukebox: [0x1a0c08, 0x3a1a10, 0x5e2c18, 0x8a4824, 0xb86a34],
  mirror: [0x06080e, 0x0c1220, 0x162036, 0x24345a, 0x3a5080],
  poster: [0x10081a, 0x2a1040, 0x4a1a6a, 0x7a2a9a],
} as const;
type Material = keyof typeof RAMPS;
const MATERIALS = Object.keys(RAMPS) as Material[];

interface Light {
  x: number;
  y: number;
  rx: number;
  ry: number;
  strength: number;
  /** Coloured light tints; white light (undefined) brightens. */
  color?: number;
}

/** Deterministic hash noise in [0, 1). */
function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

class Canvas {
  readonly mat = new Uint8Array(BAR_W * BAR_H);
  readonly shade = new Float32Array(BAR_W * BAR_H);
  /** Emissive colour per pixel, or -1. */
  readonly emit = new Int32Array(BAR_W * BAR_H).fill(-1);
  /** 1 where coloured light should not tint (emissive art already lit). */
  readonly lights: Light[] = [];

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < BAR_W && y < BAR_H;
  }

  set(x: number, y: number, material: Material, shade: number): void {
    if (!this.inside(x, y)) return;
    const i = y * BAR_W + x;
    this.mat[i] = MATERIALS.indexOf(material);
    this.shade[i] = shade;
    this.emit[i] = -1;
  }

  glow(x: number, y: number, color: number): void {
    if (!this.inside(x, y)) return;
    this.emit[y * BAR_W + x] = color;
  }

  rect(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    material: Material,
    shade: number | ((x: number, y: number) => number),
  ): void {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        this.set(
          x,
          y,
          material,
          typeof shade === "number" ? shade : shade(x, y),
        );
      }
    }
  }

  light(light: Light): void {
    this.lights.push(light);
  }
}

// ---------------------------------------------------------------- fonts

const FONT_5x7: Record<string, string[]> = {
  J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  "'": ["#", "#", ".", ".", ".", ".", "."],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
};

const FONT_3x5: Record<string, string[]> = {
  E: ["###", "#..", "##.", "#..", "###"],
  X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  T: ["###", ".#.", ".#.", ".#.", ".#."],
  W: ["#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  C: [".##", "#..", "#..", "#..", ".##"],
  O: [".#.", "#.#", "#.#", "#.#", ".#."],
  P: ["##.", "#.#", "##.", "#..", "#.."],
  N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
};

/** Draw neon text as glowing tubes; returns its width. */
function neonText(
  c: Canvas,
  text: string,
  x: number,
  y: number,
  font: Record<string, string[]>,
  scale: number,
  tube: number,
  core: number,
): number {
  let cx = x;
  for (const ch of text) {
    const glyph = font[ch];
    if (!glyph) {
      cx += 3 * scale;
      continue;
    }
    glyph.forEach((row, gy) => {
      [...row].forEach((bit, gx) => {
        if (bit !== "#") return;
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            // Tubes are brightest along their middle.
            const centre = scale === 1 || (sx === 0 && sy === 0);
            c.glow(
              cx + gx * scale + sx,
              y + gy * scale + sy,
              centre ? core : tube,
            );
          }
        }
      });
    });
    cx += (glyph[0].length + 1) * scale;
  }
  return cx - x - scale;
}

// ---------------------------------------------------------------- scene

function ceilingAndWalls(c: Canvas): void {
  // Ceiling with joists.
  c.rect(0, 0, BAR_W - 1, 19, "ceiling", (x, y) => {
    const joist = x % 32 < 3 ? -0.12 : 0;
    return 0.25 + joist - y * 0.004;
  });
  // A big duct along the ceiling, with seams.
  const ductShade = [0.45, 0.7, 0.6, 0.45, 0.32, 0.2];
  for (let y = 5; y <= 10; y++) {
    c.rect(0, y, BAR_W - 1, y, "metal", (x) =>
      x % 48 < 2 ? ductShade[y - 5] - 0.25 : ductShade[y - 5] - 0.15,
    );
  }
  // Crown moulding.
  c.rect(0, 18, BAR_W - 1, 19, "dark", 0.3);

  // Brick wall.
  for (let y = 20; y <= 99; y++) {
    const row = Math.floor((y - 20) / 5);
    const offset = row % 2 ? 6 : 0;
    for (let x = 0; x < BAR_W; x++) {
      const brickX = Math.floor((x + offset) / 12);
      const mortar = (y - 20) % 5 === 4 || (x + offset) % 12 === 11;
      const top = 0.08 * ((y - 20) / 80); // a touch lighter lower down
      if (mortar) c.set(x, y, "mortar", 0.25 + top);
      else {
        const variation = (hash(brickX, row, 1) - 0.5) * 0.18;
        const edge = (y - 20) % 5 === 0 ? 0.08 : 0; // lit top edge
        c.set(x, y, "brick", 0.28 + top + variation + edge);
      }
    }
  }

  // Wainscot panelling below a rail.
  c.rect(0, 98, BAR_W - 1, 98, "wood", 0.75);
  c.rect(0, 99, BAR_W - 1, 99, "wood", 0.45);
  c.rect(0, 100, BAR_W - 1, 126, "wood", (x, y) => {
    const board = x % 8 === 0 ? -0.18 : x % 8 === 1 ? 0.08 : 0;
    return 0.3 + board - (y - 100) * 0.004;
  });
  c.rect(0, 127, BAR_W - 1, 129, "dark", 0.4);
}

function floor(c: Canvas): void {
  // Boards run along the room, wider towards the front (perspective).
  const rows = [130, 132, 135, 139, 144, 150, 157, 165, 174, 184, 192];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r];
    const y1 = rows[r + 1] - 1;
    const length = 24 + r * 10;
    const offset = Math.floor(hash(r, 7) * length);
    for (let y = y0; y <= y1; y++) {
      for (let x = 0; x < BAR_W; x++) {
        const seam = y === y1;
        const joint = (x + offset) % length === 0;
        const board = Math.floor((x + offset) / length);
        const grain = hash(x >> 2, y, r) < 0.12 ? -0.06 : 0;
        const tone = (hash(board, r, 3) - 0.5) * 0.12;
        // Front boards a touch lighter; each board's top edge catches light.
        const edge = y === y0 ? 0.1 : 0;
        const s = seam || joint ? 0.08 : 0.36 + tone + grain + edge + r * 0.015;
        c.set(x, y, "floor", s);
      }
    }
  }
}

function entrance(c: Canvas): void {
  const d = BAR_LAYOUT.entrance;
  // The doorway, propped open: frame, then the rainy street outside.
  c.rect(d.x0 - 2, d.y0 - 3, d.x1 + 2, d.y1, "dark", 0.35);
  const signX = d.x0 + 17; // a pink neon sign across the street
  for (let y = d.y0; y <= d.y1; y++) {
    for (let x = d.x0; x <= d.x1; x++) {
      const t = (y - d.y0) / (d.y1 - d.y0);
      const nearSign = Math.abs(x - signX - 0.5) <= 1.5;
      let col: number;
      if (t < 0.22) {
        // Night sky, dithered from deep to hazy purple.
        col = bayerThreshold(x, y) < t / 0.22 ? 0x241448 : 0x120c2a;
      } else if (t < 0.78) {
        // The building opposite, lit windows and the neon sign.
        col = 0x0c0a1c;
        if (
          (x - d.x0) % 4 === 1 &&
          (y - d.y0) % 6 === 3 &&
          hash(x, y, 4) < 0.5
        ) {
          col = hash(x, y, 5) < 0.5 ? 0xffc060 : 0x40d8ff;
        }
        if (nearSign && t > 0.3 && t < 0.62) {
          col = Math.abs(x - signX - 0.5) < 1 ? 0xff4fd8 : 0x8a2a6a;
        }
      } else {
        // Wet street: dark cobbles with the sign reflected in them.
        const cobble = (x + (y % 2) * 2) % 4 === 0 || y % 3 === 0;
        col = cobble ? 0x0e0a20 : 0x1c1438;
        if (nearSign && bayerThreshold(x, y) < 0.7 - (1 - t)) col = 0xa03a8a;
      }
      // Rain.
      if (t < 0.78 && (x * 5 + y * 2) % 17 === 0) col = 0x6a70a8;
      c.glow(x, y, col);
    }
  }
  // Threshold.
  c.rect(d.x0 - 1, d.y1, d.x1 + 1, d.y1, "metal", 0.6);

  // The door itself, swung in and flat against the wall.
  const leaf0 = d.x0 - 9;
  const leaf1 = d.x0 - 4;
  c.rect(leaf0, d.y0, leaf1, d.y1, "metal", (x, y) => {
    const edge = x === leaf1 ? 0.25 : x === leaf0 ? -0.15 : 0;
    return 0.36 + edge - ((y - d.y0) / (d.y1 - d.y0)) * 0.16;
  });
  c.rect(leaf0 + 1, 98, leaf1 - 1, 98, "metal", 0.8); // push bar
  for (let y = d.y0 + 6; y <= d.y0 + 18; y++) {
    c.glow(leaf0 + 2, y, 0x6a1a4a);
    c.glow(leaf0 + 3, y, y % 4 === 0 ? 0xd0408a : 0x8a2a6a);
  }
  // A door wedge, to make the point.
  c.rect(leaf1 + 1, d.y1 - 1, leaf1 + 3, d.y1 - 1, "brass", 0.6);

  // Street light pouring in across the floor.
  c.light({ x: 31, y: 136, rx: 26, ry: 14, strength: 0.55, color: 0xff5ab0 });
  c.light({ x: 31, y: 150, rx: 18, ry: 22, strength: 0.35, color: 0x7a60d0 });

  // EXIT sign above.
  c.rect(d.x0 + 3, d.y0 - 13, d.x1 - 3, d.y0 - 5, "dark", 0.1);
  neonText(c, "EXIT", d.x0 + 6, d.y0 - 11, FONT_3x5, 1, 0xff3030, 0xff3030);
  c.light({
    x: 31,
    y: d.y0 - 9,
    rx: 22,
    ry: 16,
    strength: 0.55,
    color: 0xff2020,
  });
}

/** Night city through a rainy window. */
function cityWindow(
  c: Canvas,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  seed: number,
): void {
  c.rect(x0 - 2, y0 - 2, x1 + 2, y1 + 2, "dark", 0.4);
  c.rect(x0 - 3, y1 + 2, x1 + 3, y1 + 3, "wood", 0.7); // sill
  const skyline: number[] = [];
  for (let x = x0; x <= x1; x++) {
    const block = Math.floor((x - x0) / 7);
    skyline.push(y0 + 6 + Math.floor(hash(block, seed) * (y1 - y0) * 0.55));
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const t = (y - y0) / (y1 - y0);
      let col = t < 0.4 ? 0x0e1430 : t < 0.75 ? 0x1a1640 : 0x2a1a4a;
      if (bayerThreshold(x, y) < (t * 2.5) % 1 && t < 0.75)
        col = t < 0.4 ? 0x1a1640 : 0x2a1a4a;
      const top = skyline[x - x0];
      if (y >= top) {
        col = 0x080a16; // building
        const lit =
          (x - x0) % 3 === 1 && (y - top) % 3 === 1 && hash(x, y, seed) < 0.35;
        if (lit) col = hash(x, y, seed + 1) < 0.5 ? 0x40d8ff : 0xffc060;
      }
      // Neon signs out in the street.
      const nx = x0 + Math.floor(hash(seed, 2) * (x1 - x0 - 8)) + 4;
      if (Math.abs(x - nx) <= 1 && y > y0 + 10 && y < y0 + 22) col = 0xff4fd8;
      // Rain streaks.
      if ((x * 5 + y * 2 + seed) % 17 === 0) col = 0x5a6aa0;
      c.glow(x, y, col);
    }
  }
  // Mullions.
  for (let x = x0; x <= x1; x += 28) c.rect(x, y0, x, y1, "dark", 0.5);
  c.light({
    x: (x0 + x1) / 2,
    y: y1 + 20,
    rx: (x1 - x0) / 2 + 20,
    ry: 40,
    strength: 0.35,
    color: 0x5a78d0,
  });
}

function poster(c: Canvas, x0: number, y0: number): void {
  c.rect(
    x0,
    y0,
    x0 + 11,
    y0 + 21,
    "poster",
    (x, y) => 0.35 + ((x + y) % 5 === 0 ? 0.3 : 0),
  );
  for (let y = y0 + 3; y <= y0 + 9; y++) {
    for (let x = x0 + 3; x <= x0 + 8; x++) {
      const dx = x - x0 - 5.5;
      const dy = y - y0 - 6;
      if (dx * dx + dy * dy < 9) c.glow(x, y, dy < 0 ? 0xff7ab0 : 0xc04a90);
    }
  }
  c.rect(x0 + 2, y0 + 13, x0 + 9, y0 + 13, "poster", 0.9);
  c.rect(x0 + 2, y0 + 16, x0 + 7, y0 + 16, "poster", 0.75);
}

const BOTTLE_GLASS: [number, number, number][] = [
  [0x0e3a1a, 0x2a8a3a, 0x9af0a0],
  [0x3a1e06, 0x9a5a10, 0xffc060],
  [0x0a1a3a, 0x2a5aaa, 0x9ad0ff],
  [0x2a0a10, 0x8a1a2a, 0xff7080],
  [0x1a1a1e, 0x6a6a72, 0xe0e0f0],
];

function backBar(c: Canvas): void {
  // Wood surround and mirror.
  c.rect(104, 40, 296, 100, "wood", (x, y) => 0.32 - (y - 40) * 0.002);
  c.rect(110, 43, 290, 97, "mirror", (x, y) => {
    const streak = (x - y * 0.6) % 40;
    return 0.3 + (streak > 0 && streak < 3 ? 0.35 : 0) - (y - 43) * 0.002;
  });

  // Shelves with lit bottles.
  for (const shelfY of [58, 74, 90]) {
    let x = 113;
    let n = 0;
    while (x < 286) {
      const glass =
        BOTTLE_GLASS[Math.floor(hash(x, shelfY, 5) * BOTTLE_GLASS.length)];
      const height = 6 + Math.floor(hash(x, shelfY, 6) * 6);
      const wide = hash(x, shelfY, 7) < 0.7;
      const w = wide ? 3 : 2;
      const neck = Math.min(3, height - 4);
      for (let y = shelfY - height; y < shelfY; y++) {
        const isNeck = y < shelfY - height + neck;
        for (let i = 0; i < w; i++) {
          if (isNeck && i !== 1 && w === 3) continue;
          if (isNeck && i !== 0 && w === 2) continue;
          const col = i === 0 ? glass[2] : i === w - 1 ? glass[0] : glass[1];
          c.glow(x + i, y, isNeck && i === 0 && w === 2 ? glass[1] : col);
        }
      }
      // Cap.
      c.glow(
        x + (w === 3 ? 1 : 0),
        shelfY - height - 1,
        n % 3 === 0 ? 0xc8963a : 0x8a8a96,
      );
      x += w + 1 + Math.floor(hash(x, shelfY, 8) * 3);
      n++;
    }
    // The shelf, with an LED strip glowing underneath.
    c.rect(108, shelfY, 292, shelfY, "wood", 0.85);
    c.rect(108, shelfY + 1, 292, shelfY + 1, "wood", 0.4);
    for (let x = 110; x <= 290; x++)
      c.glow(x, shelfY + 2, x % 2 ? 0x40d8ff : 0x2aa8d8);
    c.light({
      x: 200,
      y: shelfY + 6,
      rx: 100,
      ry: 7,
      strength: 0.4,
      color: 0x40d8ff,
    });
  }

  // JAKE'S in magenta neon above the bar.
  c.rect(152, 21, 250, 38, "dark", (x, y) => 0.05 + ((x + y) % 2) * 0.02);
  const width = neonText(c, "JAKE'S", 0, -100, FONT_5x7, 2, 0, 0); // measure
  neonText(
    c,
    "JAKE'S",
    Math.round(201 - width / 2),
    23,
    FONT_5x7,
    2,
    0xff3fcf,
    0xffb0f0,
  );
  c.light({ x: 201, y: 30, rx: 80, ry: 30, strength: 0.7, color: 0xff3fcf });
}

function counter(c: Canvas): void {
  const k = BAR_LAYOUT.counter;
  // Polished top with a bright front edge.
  c.rect(k.x0, k.y0, k.x1, k.y0, "counterTop", 0.95);
  c.rect(
    k.x0,
    k.y0 + 1,
    k.x1,
    k.y0 + 3,
    "counterTop",
    (x) => 0.55 + (hash(x >> 3, 1, 9) - 0.5) * 0.1,
  );
  c.rect(k.x0, k.y0 + 4, k.x1, k.y0 + 4, "counterTop", 0.25);
  // Front, panelled.
  c.rect(k.x0, k.y0 + 5, k.x1, k.y1, "counterFront", (x, y) => {
    const panel = (x - k.x0) % 26;
    const edge = panel === 0 ? -0.2 : panel === 1 ? 0.12 : 0;
    return 0.36 + edge - (y - k.y0) * 0.006;
  });
  // Cyan LED strip under the lip.
  for (let x = k.x0 + 1; x < k.x1; x++) c.glow(x, k.y0 + 5, 0x40e8ff);
  c.light({
    x: 200,
    y: k.y0 + 9,
    rx: 115,
    ry: 9,
    strength: 0.45,
    color: 0x40e8ff,
  });
  // Brass foot rail and kick plate.
  c.rect(k.x0 + 2, 130, k.x1 - 2, 130, "brass", 0.85);
  c.rect(k.x0 + 2, 131, k.x1 - 2, 131, "brass", 0.35);
  for (let x = k.x0 + 8; x < k.x1; x += 40)
    c.rect(x, 132, x, 134, "brass", 0.3);
  c.rect(k.x0, k.y1 - 2, k.x1, k.y1, "dark", 0.3);

  // Beer taps.
  for (const [i, tx] of [158, 164, 170].entries()) {
    c.rect(tx - 1, 101, tx + 1, 101, "metal", 0.8);
    c.rect(tx, 95, tx, 100, "metal", 0.65);
    c.glow(tx, 93, [0xffc060, 0x40d8ff, 0xff4fd8][i]);
    c.glow(tx, 94, [0xc08030, 0x2a90b0, 0xc03090][i]);
  }
  // Glasses.
  for (const gx of [190, 196, 232]) {
    c.rect(gx, 99, gx + 2, 103, "mirror", (x) => (x === gx ? 0.9 : 0.5));
    c.glow(gx + 1, 101, 0xffc060);
  }
  // Till with a green display.
  c.rect(
    266,
    94,
    284,
    103,
    "metal",
    (x, y) => 0.4 - (y - 94) * 0.02 + (y === 94 ? 0.3 : 0),
  );
  c.rect(269, 91, 279, 94, "dark", 0.2);
  for (let x = 270; x <= 278; x++) c.glow(x, 92, x % 2 ? 0x40ff80 : 0x20a050);
}

function stools(c: Canvas): void {
  for (const sx of [118, 146, 174, 202, 230, 258, 286]) {
    // Seat.
    for (let y = 124; y <= 128; y++) {
      for (let x = sx - 6; x <= sx + 6; x++) {
        const dx = (x - sx) / 6.5;
        const dy = (y - 126) / 2.5;
        if (dx * dx + dy * dy > 1) continue;
        c.set(
          x,
          y,
          "vinyl",
          y === 124 ? 0.9 : y === 125 ? 0.65 : 0.4 - dy * 0.1,
        );
      }
    }
    // Pole, foot ring and base.
    c.rect(sx, 129, sx, 144, "metal", 0.6);
    c.rect(sx + 1, 129, sx + 1, 144, "metal", 0.3);
    c.rect(sx - 3, 138, sx + 3, 138, "metal", 0.7);
    c.rect(sx - 4, 145, sx + 4, 145, "metal", 0.55);
    c.rect(
      sx - 3,
      BAR_LAYOUT.stoolBaseY,
      sx + 3,
      BAR_LAYOUT.stoolBaseY,
      "metal",
      0.2,
    );
  }
}

function hangingLamp(
  c: Canvas,
  x: number,
  length: number,
  warm = 0xffd890,
): void {
  c.rect(x, 20, x, 20 + length, "dark", 0.5);
  const top = 21 + length;
  for (let y = top; y < top + 5; y++) {
    const half = 1 + (y - top);
    c.rect(
      x - half,
      y,
      x + half,
      y,
      "metal",
      (px) => 0.35 + (px < x ? 0.25 : 0) + (y === top ? 0.2 : 0),
    );
  }
  c.rect(x - 2, top + 5, x + 2, top + 5, "dark", 0.1);
  c.glow(x - 1, top + 5, warm);
  c.glow(x, top + 5, 0xffffff);
  c.glow(x + 1, top + 5, warm);
}

function jukebox(c: Canvas): void {
  const j = BAR_LAYOUT.jukebox;
  const cx = (j.x0 + j.x1) / 2;
  const arcY = j.y0 + 14;
  for (let y = j.y0; y <= j.y1; y++) {
    for (let x = j.x0; x <= j.x1; x++) {
      const dx = x - cx;
      const dy = y - arcY;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (y < arcY && r > 14) continue; // rounded top
      const side = x - j.x0 < 3 ? 0.25 : j.x1 - x < 3 ? -0.15 : 0;
      c.set(x, y, "jukebox", 0.45 + side - (y - j.y0) * 0.004);
      // Glowing tubes around the arch.
      if (y < arcY + 26 && (Math.abs(r - 12) < 0.8 || Math.abs(r - 9) < 0.7)) {
        const hue = Math.floor((Math.atan2(dy, dx) + Math.PI) * 2) % 3;
        c.glow(x, y, [0xff4fd8, 0xffc060, 0x40d8ff][hue]);
      }
    }
  }
  // Record window and grille.
  for (let y = arcY + 2; y <= arcY + 12; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const rec = Math.hypot(x - cx, (y - arcY - 7) * 1.4) % 3 < 1;
      c.glow(x, y, rec ? 0x3a1a10 : 0xffb050);
    }
  }
  for (let y = arcY + 16; y <= j.y1 - 6; y++) {
    for (let x = j.x0 + 5; x <= j.x1 - 5; x++) {
      c.set(x, y, "jukebox", (x + y) % 2 ? 0.2 : 0.55);
    }
  }
  c.rect(j.x0 + 2, j.y1 - 4, j.x1 - 2, j.y1, "dark", 0.3);
  c.light({
    x: cx,
    y: arcY + 6,
    rx: 34,
    ry: 40,
    strength: 0.6,
    color: 0xff6ad0,
  });
  c.light({ x: cx, y: 146, rx: 30, ry: 10, strength: 0.4, color: 0xff6ad0 });
}

function booth(c: Canvas, x0: number): void {
  // High-backed benches either side of a table, seen side-on.
  for (const [bx, facing] of [
    [x0, 1],
    [x0 + 48, -1],
  ] as const) {
    c.rect(bx, 96, bx + 5, 134, "vinyl", (x, y) => {
      const tuft = (y - 96) % 7 === 3 && (x - bx) % 3 === 1 ? 0.25 : 0;
      const roll = y === 96 ? 0.35 : 0;
      return 0.4 + tuft + roll + (facing === 1 ? -0.05 : 0.05);
    });
    const seat0 = facing === 1 ? bx + 6 : bx - 9;
    c.rect(seat0, 117, seat0 + 9, 117, "vinyl", 0.8);
    c.rect(seat0, 118, seat0 + 9, 121, "vinyl", 0.45);
    c.rect(seat0, 122, seat0 + 9, 134, "dark", 0.35);
  }
  // Table.
  c.rect(x0 + 15, 109, x0 + 39, 109, "counterTop", 0.9);
  c.rect(x0 + 15, 110, x0 + 39, 111, "counterTop", 0.45);
  c.rect(x0 + 27, 112, x0 + 27, 132, "metal", 0.5);
  c.rect(x0 + 22, 133, x0 + 32, 134, "metal", 0.35);
  // A candle-light lamp on the table.
  c.glow(x0 + 27, 107, 0xffd080);
  c.glow(x0 + 27, 108, 0xffa040);
  c.light({ x: x0 + 27, y: 108, rx: 22, ry: 12, strength: 0.45 });
}

function restroom(c: Canvas): void {
  const r = BAR_LAYOUT.restroom;
  c.rect(r.x0 - 2, r.y0 - 2, r.x1 + 2, r.y1, "dark", 0.35);
  c.rect(r.x0, r.y0, r.x1, r.y1, "wood", (x, y) => {
    const panel =
      (y - r.y0) % 20 < 1 || x === r.x0 + 3 || x === r.x1 - 3 ? -0.12 : 0;
    return 0.42 + panel - (y - r.y0) * 0.003;
  });
  c.rect(r.x1 - 4, 98, r.x1 - 2, 98, "brass", 0.9);
  c.rect(r.x0 + 4, r.y0 - 12, r.x1 - 4, r.y0 - 5, "dark", 0.1);
  neonText(c, "WC", r.x0 + 6, r.y0 - 11, FONT_3x5, 1, 0x40d8ff, 0x40d8ff);
  c.light({
    x: (r.x0 + r.x1) / 2,
    y: r.y0 - 8,
    rx: 18,
    ry: 12,
    strength: 0.5,
    color: 0x40d8ff,
  });
}

function pipe(c: Canvas, x: number): void {
  c.rect(x - 1, 11, x - 1, 129, "metal", 0.75);
  c.rect(x, 11, x, 129, "metal", 0.45);
  c.rect(x + 1, 11, x + 1, 129, "metal", 0.2);
  for (let y = 30; y < 126; y += 24)
    c.rect(x - 2, y, x + 2, y + 1, "metal", 0.55);
}

/** Paint the whole room into a canvas. */
function paint(): Canvas {
  const c = new Canvas();
  ceilingAndWalls(c);
  floor(c);

  entrance(c);
  cityWindow(c, 54, 36, 86, 90, 11);
  poster(c, 90, 44);
  backBar(c);
  counter(c);
  stools(c);
  for (const x of [128, 274]) hangingLamp(c, x, 8);
  pipe(c, 306);
  jukebox(c);
  cityWindow(c, 358, 34, 474, 86, 23);
  booth(c, 358);
  booth(c, 418);
  hangingLamp(c, 385, 10);
  hangingLamp(c, 445, 10);
  restroom(c);

  // White light from the lamps: pools on the wall, the counter and the floor.
  for (const x of [128, 274]) {
    c.light({ x, y: 42, rx: 34, ry: 40, strength: 0.32 });
    c.light({ x, y: 104, rx: 36, ry: 8, strength: 0.5 });
    c.light({ x, y: 156, rx: 54, ry: 20, strength: 0.42 });
  }
  // The sign and back bar light the middle of the counter and floor.
  c.light({ x: 201, y: 104, rx: 60, ry: 8, strength: 0.35 });
  c.light({ x: 201, y: 158, rx: 70, ry: 22, strength: 0.25 });
  for (const x of [385, 445]) {
    c.light({ x, y: 60, rx: 30, ry: 40, strength: 0.3 });
    c.light({ x, y: 156, rx: 44, ry: 18, strength: 0.38 });
  }
  // Shine on the floorboards: long reflections of the brightest lights.
  c.light({ x: 201, y: 160, rx: 26, ry: 34, strength: 0.4, color: 0xff3fcf });
  c.light({ x: 330, y: 160, rx: 16, ry: 30, strength: 0.45, color: 0xffa050 });
  c.light({ x: 31, y: 158, rx: 12, ry: 26, strength: 0.35, color: 0xff3030 });
  c.light({ x: 416, y: 162, rx: 70, ry: 26, strength: 0.25, color: 0x5a78d0 });
  c.light({ x: 497, y: 156, rx: 12, ry: 22, strength: 0.35, color: 0x40d8ff });
  // Floor reflections of the counter's LED strip and the windows.
  c.light({ x: 200, y: 142, rx: 120, ry: 8, strength: 0.3, color: 0x40e8ff });
  c.light({ x: 70, y: 150, rx: 40, ry: 16, strength: 0.25, color: 0x5a78d0 });
  return c;
}

const falloff = (l: Light, x: number, y: number): number => {
  const dx = (x - l.x) / l.rx;
  const dy = (y - l.y) / l.ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  return d >= 1 ? 0 : (1 - d) * (1 - d);
};

/** Render the bar as RGB pixels (BAR_W x BAR_H, 3 bytes each). */
export function renderBar(): Uint8Array {
  const c = paint();
  const out = new Uint8Array(BAR_W * BAR_H * 3);
  const white = c.lights.filter((l) => l.color === undefined);
  const coloured = c.lights.filter((l) => l.color !== undefined);

  for (let y = 0; y < BAR_H; y++) {
    for (let x = 0; x < BAR_W; x++) {
      const i = y * BAR_W + x;
      let col: Rgb;
      if (c.emit[i] >= 0) {
        col = rgb(c.emit[i]);
      } else {
        const ramp = RAMPS[MATERIALS[c.mat[i]]];
        let s = c.shade[i] - 0.08; // the room is dark
        for (const l of white) s += falloff(l, x, y) * l.strength;
        col = rgb(ramp[ditherLevel(s, ramp.length, x, y)]);

        // Coloured light: tint a dithered share of pixels towards it.
        let best = 0;
        let tint = 0;
        for (const l of coloured) {
          const w = falloff(l, x, y) * l.strength;
          if (w > best) {
            best = w;
            tint = l.color!;
          }
        }
        if (best > 0 && bayerThreshold(x + 1, y + 2) < best) {
          const t = rgb(tint);
          col = col.map((v, k) =>
            Math.round(v * 0.55 + t[k] * 0.45 * (0.35 + best)),
          ) as Rgb;
          col = col.map((v) => Math.min(255, v)) as Rgb;
        }
      }
      out.set(col, i * 3);
    }
  }
  return out;
}
