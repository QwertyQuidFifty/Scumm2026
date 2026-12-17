/**
 * Neon signs painted into the stage backgrounds, and how they animate.
 *
 * Each sign is a rectangle (in background coordinates: the area the
 * background is drawn into, 1024x768 for one-screen stages and wider for
 * scrolling ones) split into one or more segments, e.g. one per letter. A
 * light's reflection on the floor can be another segment with the same
 * behaviour and seed, so it flickers in step with the light. At runtime the bright, saturated "neon" pixels inside each segment
 * are picked out of the background image and redrawn on top of it, so the
 * overlay matches the painted sign exactly. Each segment's brightness then
 * follows a behaviour curve over time.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * - pulse: steady glow that breathes slowly
 * - buzz: mostly steady, with a short flickering burst every few seconds
 * - broken: a failing tube that stutters and cuts out for a while
 * - fluorescent: a strip light with an occasional quick double-flicker
 * - candle: a small flame, wavering quickly and irregularly, never out
 * - beacon: a warning light that blinks on briefly every two seconds
 */
export type NeonBehaviour =
  | "pulse"
  | "buzz"
  | "broken"
  | "fluorescent"
  | "candle"
  | "beacon";

export interface NeonSegment {
  rect: Rect;
  behaviour: NeonBehaviour;
  /** Varies the timing so signs don't flicker in sync. */
  seed: number;
}

export interface NeonSign {
  id: string;
  stageId: string;
  segments: NeonSegment[];
  /** Strength of the blurred halo around the sign (0..1). */
  glow: number;
  /** Painted on this backdrop (its asset name), not the background. */
  backdrop?: string;
}

const whole = (
  rect: Rect,
  behaviour: NeonBehaviour,
  seed: number,
): NeonSegment[] => [{ rect, behaviour, seed }];

/** Letters of the vertical HOTEL sign, top to bottom (E is the broken one). */
const HOTEL_X = 168;
const HOTEL_W = 56;
const hotelLetter = (
  y0: number,
  y1: number,
  behaviour: NeonBehaviour,
  seed: number,
): NeonSegment => ({
  rect: { x: HOTEL_X, y: y0, w: HOTEL_W, h: y1 - y0 },
  behaviour,
  seed,
});

export const NEON_SIGNS: NeonSign[] = [
  // Street
  {
    id: "hotel",
    stageId: "cyberpunk-street",
    glow: 0.9,
    segments: [
      hotelLetter(22, 98, "pulse", 1),
      hotelLetter(98, 164, "pulse", 1),
      hotelLetter(164, 229, "pulse", 1),
      hotelLetter(229, 294, "broken", 7),
      hotelLetter(294, 360, "pulse", 1),
    ],
  },
  {
    id: "bar",
    stageId: "cyberpunk-street",
    glow: 0.9,
    segments: whole({ x: 652, y: 322, w: 102, h: 122 }, "buzz", 3),
  },
  {
    id: "cyan-left",
    stageId: "cyberpunk-street",
    glow: 0.7,
    segments: whole({ x: 772, y: 36, w: 62, h: 246 }, "pulse", 11),
  },
  {
    id: "cyan-right",
    stageId: "cyberpunk-street",
    glow: 0.7,
    segments: whole({ x: 864, y: 26, w: 88, h: 276 }, "pulse", 23),
  },
  {
    id: "cyan-small",
    stageId: "cyberpunk-street",
    glow: 0.6,
    segments: whole({ x: 298, y: 402, w: 46, h: 50 }, "buzz", 17),
  },
  // Shop
  {
    id: "open",
    stageId: "test-indoor",
    glow: 1,
    segments: whole({ x: 608, y: 134, w: 158, h: 84 }, "buzz", 5),
  },
  {
    id: "ceiling-light",
    stageId: "test-indoor",
    glow: 0.8,
    segments: whole({ x: 336, y: 140, w: 194, h: 26 }, "fluorescent", 13),
  },
  {
    id: "door-sign",
    stageId: "test-indoor",
    glow: 0.7,
    segments: whole({ x: 890, y: 280, w: 36, h: 90 }, "pulse", 29),
  },
];

// Jake's Bar (background area 1708x768): positions follow public/assets/bar.png.

/** Letters of JAKE'S: steady pink, with a buzzing 'S on the end. */
const JAKES_Y = 124;
const JAKES_H = 80;
const jakesLetter = (
  x0: number,
  x1: number,
  behaviour: NeonBehaviour,
  seed: number,
): NeonSegment => ({
  rect: { x: x0, y: JAKES_Y, w: x1 - x0, h: JAKES_H },
  behaviour,
  seed,
});

NEON_SIGNS.push(
  {
    id: "jakes",
    stageId: "bar",
    glow: 0.9,
    segments: [
      jakesLetter(536, 576, "pulse", 31), // J
      jakesLetter(576, 626, "pulse", 31), // A
      jakesLetter(626, 682, "pulse", 31), // K
      jakesLetter(682, 734, "pulse", 31), // E
      jakesLetter(734, 804, "buzz", 37), // 'S
      // The sign's pink reflection on the floorboards.
      {
        rect: { x: 580, y: 585, w: 150, h: 110 },
        behaviour: "pulse",
        seed: 31,
      },
    ],
  },
  {
    id: "bar-exit",
    stageId: "bar",
    glow: 0.6,
    segments: whole({ x: 74, y: 220, w: 80, h: 42 }, "pulse", 41),
  },
  {
    id: "bar-wc",
    stageId: "bar",
    glow: 0.6,
    segments: whole({ x: 1614, y: 238, w: 64, h: 44 }, "buzz", 43),
  },
  {
    id: "bar-lamp-left",
    stageId: "bar",
    glow: 0.6,
    segments: [
      { rect: { x: 388, y: 190, w: 90, h: 30 }, behaviour: "pulse", seed: 53 },
      { rect: { x: 400, y: 585, w: 90, h: 115 }, behaviour: "pulse", seed: 53 },
    ],
  },
  {
    id: "bar-lamp-right",
    stageId: "bar",
    glow: 0.6,
    segments: [
      {
        rect: { x: 878, y: 190, w: 90, h: 30 },
        behaviour: "fluorescent",
        seed: 47,
      },
      {
        rect: { x: 870, y: 585, w: 100, h: 115 },
        behaviour: "fluorescent",
        seed: 47,
      },
    ],
  },
  {
    id: "bar-counter-led",
    stageId: "bar",
    glow: 0.5,
    segments: whole({ x: 314, y: 436, w: 686, h: 22 }, "pulse", 59),
  },
  {
    id: "jukebox",
    stageId: "bar",
    glow: 0.8,
    segments: [
      {
        rect: { x: 1032, y: 338, w: 132, h: 210 },
        behaviour: "pulse",
        seed: 61,
      },
      {
        rect: { x: 1056, y: 585, w: 90, h: 100 },
        behaviour: "pulse",
        seed: 61,
      },
    ],
  },
  {
    // A sign across the street, seen through the open doorway. The neon
    // outside (doorway and windows) only breathes: it never cuts out.
    id: "doorway-neon",
    stageId: "bar",
    glow: 0.7,
    segments: [
      { rect: { x: 116, y: 355, w: 36, h: 195 }, behaviour: "pulse", seed: 67 },
      { rect: { x: 70, y: 552, w: 95, h: 110 }, behaviour: "pulse", seed: 67 },
    ],
  },
  {
    id: "window-neon",
    stageId: "bar",
    glow: 0.6,
    segments: whole({ x: 226, y: 236, w: 24, h: 58 }, "pulse", 71),
  },
  {
    id: "big-window-neon",
    stageId: "bar",
    glow: 0.6,
    segments: whole({ x: 1250, y: 214, w: 30, h: 66 }, "pulse", 73),
  },
);

// The candles on the two booth tables: each flame and its glow on the table.
NEON_SIGNS.push(
  {
    id: "candle-left",
    stageId: "bar",
    glow: 0.7,
    segments: whole({ x: 1260, y: 428, w: 52, h: 30 }, "candle", 83),
  },
  {
    id: "candle-right",
    stageId: "bar",
    glow: 0.7,
    segments: whole({ x: 1452, y: 428, w: 60, h: 30 }, "candle", 89),
  },
);

// The Haven gate (2252x768, painted at 4 units per art pixel). Rects are
// given in art pixels, inclusive, and scaled up.
const art = (x0: number, y0: number, x1: number, y1: number): Rect => ({
  x: x0 * 4,
  y: y0 * 4,
  w: (x1 - x0 + 1) * 4,
  h: (y1 - y0 + 1) * 4,
});

/** A wall lamp and its streak on the wet ground, in step. */
const havenLamp = (
  id: string,
  lamp: Rect,
  reflection: Rect | null,
  behaviour: NeonBehaviour,
  seed: number,
): NeonSign => ({
  id,
  stageId: "haven-gate",
  glow: 0.6,
  segments: [lamp, reflection]
    .filter((rect): rect is Rect => rect !== null)
    .map((rect) => ({ rect, behaviour, seed })),
});

NEON_SIGNS.push(
  {
    id: "haven-subtitle",
    stageId: "haven-gate",
    glow: 0.6,
    segments: [
      { rect: art(44, 52, 72, 54), behaviour: "pulse", seed: 101 },
      { rect: art(54, 128, 60, 158), behaviour: "pulse", seed: 101 },
    ],
  },
  {
    id: "haven-floodlights",
    stageId: "haven-gate",
    glow: 0.5,
    segments: [
      { rect: art(33, 16, 43, 20), behaviour: "pulse", seed: 103 },
      { rect: art(77, 16, 86, 20), behaviour: "pulse", seed: 107 },
    ],
  },
  {
    id: "haven-intake-sign",
    stageId: "haven-gate",
    glow: 0.6,
    segments: whole(art(110, 87, 120, 92), "buzz", 109),
  },
  {
    id: "haven-intake-screen",
    stageId: "haven-gate",
    glow: 0.5,
    segments: whole(art(109, 94, 121, 102), "fluorescent", 113),
  },
  havenLamp("haven-lamp-1", art(7, 56, 18, 72), null, "pulse", 127),
  havenLamp(
    "haven-lamp-2",
    art(100, 56, 111, 71),
    art(105, 130, 120, 186),
    "pulse",
    131,
  ),
  havenLamp(
    "haven-lamp-3",
    art(145, 56, 157, 72),
    art(150, 139, 156, 163),
    "pulse",
    137,
  ),
  havenLamp(
    "haven-lamp-4",
    art(194, 56, 206, 72),
    art(195, 144, 203, 184),
    "pulse",
    139,
  ),
  havenLamp(
    "haven-lamp-5",
    art(251, 56, 262, 75),
    art(253, 134, 261, 186),
    "buzz",
    149,
  ),
  havenLamp(
    "haven-lamp-6",
    art(314, 56, 323, 72),
    art(315, 148, 321, 191),
    "pulse",
    151,
  ),
  havenLamp(
    "haven-lamp-7",
    art(372, 55, 382, 72),
    art(371, 134, 379, 191),
    "pulse",
    157,
  ),
  havenLamp(
    "haven-streetlight",
    art(437, 73, 447, 88),
    art(435, 163, 440, 184),
    "broken",
    163,
  ),
  {
    id: "haven-beacon-left",
    stageId: "haven-gate",
    glow: 0.9,
    segments: whole(art(161, 15, 165, 18), "beacon", 167),
    backdrop: "haven-gate-city",
  },
  {
    id: "haven-beacon-right",
    stageId: "haven-gate",
    glow: 0.9,
    segments: whole(art(359, 15, 364, 18), "beacon", 170),
    backdrop: "haven-gate-city",
  },
  {
    id: "haven-fire-drum",
    stageId: "haven-gate",
    glow: 0.9,
    segments: [
      { rect: art(471, 107, 494, 131), behaviour: "candle", seed: 173 },
      { rect: art(481, 133, 501, 155), behaviour: "candle", seed: 173 },
    ],
  },
  {
    id: "haven-post-7",
    stageId: "haven-gate",
    glow: 0.6,
    segments: whole(art(509, 75, 524, 90), "buzz", 179),
  },
  {
    id: "haven-hut-window",
    stageId: "haven-gate",
    glow: 0.5,
    segments: whole(art(540, 106, 550, 117), "pulse", 181),
  },
  {
    id: "haven-floodlight",
    stageId: "haven-gate",
    glow: 0.6,
    segments: whole(art(552, 49, 558, 55), "pulse", 191),
  },
);

export function signsForStage(stageId: string): NeonSign[] {
  return NEON_SIGNS.filter((s) => s.stageId === stageId);
}

// ---------------------------------------------------------------------------
// Masks
// ---------------------------------------------------------------------------

/** Minimum brightness (HSV value) and saturation for a pixel to count as neon. */
export const NEON_MIN_VALUE = 0.55;
export const NEON_MIN_SATURATION = 0.45;

/** True when an RGB colour is bright and saturated enough to be neon. */
export function isNeon(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const value = max / 255;
  const saturation = max === 0 ? 0 : (max - min) / max;
  return value >= NEON_MIN_VALUE && saturation >= NEON_MIN_SATURATION;
}

/**
 * Copy the neon pixels inside `rect` (in image pixels) out of an RGBA
 * image; everything else becomes transparent. Returns RGBA rows for the
 * rect and how many pixels were kept.
 */
export function extractNeon(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
  rect: Rect,
): { data: Uint8ClampedArray; width: number; height: number; count: number } {
  const x0 = Math.max(0, Math.floor(rect.x));
  const y0 = Math.max(0, Math.floor(rect.y));
  const x1 = Math.min(width, Math.ceil(rect.x + rect.w));
  const y1 = Math.min(height, Math.ceil(rect.y + rect.h));
  const w = Math.max(0, x1 - x0);
  const h = Math.max(0, y1 - y0);
  const data = new Uint8ClampedArray(w * h * 4);
  let count = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const src = ((y0 + y) * width + (x0 + x)) * 4;
      const r = pixels[src];
      const g = pixels[src + 1];
      const b = pixels[src + 2];
      if (!isNeon(r, g, b)) continue;
      const dst = (y * w + x) * 4;
      data[dst] = r;
      data[dst + 1] = g;
      data[dst + 2] = b;
      data[dst + 3] = 255;
      count++;
    }
  }
  return { data, width: w, height: h, count };
}

// ---------------------------------------------------------------------------
// Timing
// ---------------------------------------------------------------------------

/** Deterministic pseudo-random number in [0, 1) for an integer key. */
export function hash01(n: number): number {
  let h = Math.imul(n | 0, 0x9e3779b1) ^ 0x85ebca6b;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** Brightness while lit, with a slow breathing motion. */
function breathe(t: number, seed: number): number {
  const period = 2600 + (seed % 7) * 230;
  const phase = (seed % 5) * 1.3;
  return 0.92 + 0.08 * Math.sin((2 * Math.PI * t) / period + phase);
}

/** Rapid random on/off flicker within a burst. */
function stutter(t: number, seed: number, stepMs: number): number {
  return hash01(Math.floor(t / stepMs) * 31 + seed) < 0.45 ? 0.12 : 1.15;
}

/**
 * Brightness of a neon segment at time t (ms): about 1 when lit normally,
 * up to ~1.15 at a flicker's peak, down to ~0.1 when the tube is off.
 */
export function neonBrightness(
  behaviour: NeonBehaviour,
  t: number,
  seed: number,
): number {
  const base = breathe(t, seed);
  switch (behaviour) {
    case "pulse":
      return base;

    case "buzz": {
      // Every ~6s window has a 60% chance of one 450ms flicker burst.
      const windowMs = 6000;
      const w = Math.floor(t / windowMs);
      const within = t - w * windowMs;
      if (hash01(w * 7 + seed) < 0.6) {
        const start = 500 + hash01(w * 13 + seed) * 4500;
        if (within >= start && within < start + 450) {
          return stutter(t, seed, 60);
        }
      }
      return base;
    }

    case "broken": {
      // ~2.5s windows: sometimes dead for a while, sometimes stuttering.
      const windowMs = 2500;
      const w = Math.floor(t / windowMs);
      const within = t - w * windowMs;
      const roll = hash01(w * 17 + seed);
      if (roll < 0.3) {
        const offFor = 600 + hash01(w * 19 + seed) * 1500;
        return within < offFor ? 0.08 : stutter(t, seed, 70);
      }
      if (roll < 0.6 && within < 700) return stutter(t, seed, 50);
      return base * 0.95;
    }

    case "candle": {
      // Two quick, out-of-step wavers, plus a brief gutter now and then
      // (a draught): lively, but the flame never goes out.
      const waver =
        0.06 * Math.sin(t / 83 + seed) + 0.04 * Math.sin(t / 37 + seed * 2.3);
      const slot = Math.floor(t / 140);
      const gutter = hash01(slot * 31 + seed) < 0.08 ? -0.15 : 0;
      return 0.95 + waver + gutter;
    }

    case "beacon": {
      // On for 350ms every 2s, the phase set by the seed.
      const period = 2000;
      const phase = (seed % 4) * (period / 4);
      return (t + phase) % period < 350 ? 1.1 : 0.15;
    }

    case "fluorescent": {
      // ~9s windows: half have a quick double-flicker.
      const windowMs = 9000;
      const w = Math.floor(t / windowMs);
      const within = t - w * windowMs;
      if (hash01(w * 23 + seed) < 0.5) {
        const start = 1000 + hash01(w * 29 + seed) * 6000;
        if (within >= start && within < start + 300) {
          return Math.floor((within - start) / 50) % 2 === 0 ? 0.2 : 1.1;
        }
      }
      return 0.97 + 0.03 * Math.sin(t / 37);
    }
  }
}
