/**
 * The lights painted on the overworld map (street lights, neon, the Haven's
 * windows), picked out of the picture so they can twinkle.
 *
 * A light is a blob of bright, coloured art pixels. Most lights sparkle
 * now and then, each in its own time; a few are broken and stutter out.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface MapLight {
  /** Its art pixels, as [x, y]. */
  pixels: [number, number][];
  /** The brightest pixel: where a sparkle's star is centred. */
  centre: [number, number];
  /** Colour of the brightest pixel, 0xRRGGBB. */
  color: number;
  /** Varies the timing so lights don't twinkle together. */
  seed: number;
  broken: boolean;
}

/** Bright and coloured: a lamp or neon, not a pale wall or the dark city. */
export function isLightPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max >= 170 && max - min >= 70;
}

/** A number in [0, 1) from two integers, the same every time. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Share of lights that are broken. */
const BROKEN_SHARE = 0.08;

/**
 * Find the lights in a picture (RGBA, one entry per art pixel): blobs of
 * touching light pixels, diagonals included.
 */
export function findLights(
  pixels: ArrayLike<number>,
  width: number,
  height: number,
): MapLight[] {
  const at = (x: number, y: number) => (y * width + x) * 4;
  const lit = (x: number, y: number) => {
    const i = at(x, y);
    return isLightPixel(pixels[i], pixels[i + 1], pixels[i + 2]);
  };
  const seen = new Uint8Array(width * height);
  const lights: MapLight[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (seen[y * width + x] || !lit(x, y)) continue;
      seen[y * width + x] = 1;
      const blob: [number, number][] = [];
      const stack: [number, number][] = [[x, y]];
      while (stack.length) {
        const [px, py] = stack.pop()!;
        blob.push([px, py]);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const qx = px + dx;
            const qy = py + dy;
            if (qx < 0 || qy < 0 || qx >= width || qy >= height) continue;
            if (seen[qy * width + qx] || !lit(qx, qy)) continue;
            seen[qy * width + qx] = 1;
            stack.push([qx, qy]);
          }
        }
      }
      blob.sort((a, b) => a[1] - b[1] || a[0] - b[0]);

      let centre = blob[0];
      let best = -1;
      for (const p of blob) {
        const i = at(p[0], p[1]);
        const sum = pixels[i] + pixels[i + 1] + pixels[i + 2];
        if (sum > best) {
          best = sum;
          centre = p;
        }
      }
      const i = at(centre[0], centre[1]);
      const color = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      const seed = lights.length + 1;
      lights.push({
        pixels: blob,
        centre,
        color,
        seed,
        broken: hash(seed, 7) < BROKEN_SHARE,
      });
    }
  }
  return lights;
}

/** How long one sparkle lasts, ms. */
const SPARKLE_MS = 700;
/** Chance that a light sparkles in any one sparkle-length of time. */
const SPARKLE_CHANCE = 0.045;

export interface LightState {
  /** Extra brightness on top of the painted light, 0..1. */
  boost: number;
  /** How far it has gone out, 0 (as painted) to 1 (dark). */
  out: number;
  /** The star around a sparkle, 0..1. */
  star: number;
}

/** How a light looks at a moment in time (ms). */
export function lightState(light: MapLight, timeMs: number): LightState {
  const { seed } = light;
  if (light.broken) {
    // Every few seconds it may fail for a while, stuttering on and off.
    const episode = Math.floor(timeMs / 2600);
    const failing = hash(seed, episode) < 0.55;
    const flick = hash(seed, Math.floor(timeMs / 110)) < 0.6;
    return { boost: 0, out: failing && flick ? 1 : 0, star: 0 };
  }

  // A slow, faint shimmer all the time.
  const period = 1100 + hash(seed, 1) * 1600;
  const shimmer =
    0.12 * (0.5 + 0.5 * Math.sin((timeMs / period) * 2 * Math.PI + seed));

  // Now and then a sparkle: up and down again.
  const t = timeMs + hash(seed, 2) * SPARKLE_MS;
  const slot = Math.floor(t / SPARKLE_MS);
  let sparkle = 0;
  if (hash(seed, slot) < SPARKLE_CHANCE) {
    sparkle = Math.sin(((t % SPARKLE_MS) / SPARKLE_MS) * Math.PI);
  }
  return {
    boost: Math.min(1, shimmer + sparkle),
    out: 0,
    star: sparkle > 0.5 ? (sparkle - 0.5) * 2 : 0,
  };
}
