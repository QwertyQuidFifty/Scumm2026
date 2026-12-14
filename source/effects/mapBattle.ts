/**
 * The scrapyard siege as it looks from the map: a ring of gunfire aimed
 * into the lot, shots coming back, explosions, and fires whose smoke
 * drifts off over the city. The close-up version is in siegeBattle.
 *
 * Everything is worked out from the time alone, as a list of art pixels,
 * so there is no state to keep.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import { hash } from "./mapLights.ts";

interface Point {
  x: number;
  y: number;
}

/** Where it all is, in world units. */
export interface MapBattleLayout {
  /** The troops, on the streets round the lot. */
  besiegers: readonly Point[];
  /** The gang, in the lot. */
  defenders: readonly Point[];
  /** Where shells land. */
  blasts: readonly Point[];
  /** Always burning, and smoking. */
  fires: readonly Point[];
}

/** One art pixel, in art pixels from the top left of the world. */
export interface Dot {
  x: number;
  y: number;
  color: number;
  alpha: number;
  smoke?: boolean;
}

const TROOPS = [0xe8ffff, 0x35d6e6];
const GANG = [0xfff0b0, 0xff7a2a];
const FIRE = [0xfff6d0, 0xffd050, 0xff8a28, 0xc8401c];
const SMOKE = 0x8a7a90;

const BOLT_MS = 520;
const BOLT_GAP_MS = 280;
const BURST = 3;
const SHOT_PERIOD = 2600;
const BLAST_PERIOD = 3800;
const BLAST_MS = 1500;
/** The share of that it spends burning; the rest is smoke. */
const BURNING = 0.4;
const PUFF_MS = 6000;
const PUFFS = 13;
/** How far smoke drifts, in art pixels. */
const DRIFT = { x: 15, y: -21 };

/** What's showing at a time (ms), drawn in order. */
export function mapBattleAt(
  l: MapBattleLayout,
  t: number,
  pixel: number,
): Dot[] {
  const smoke: Dot[] = [];
  const lights: Dot[] = [];
  const art = (p: Point) => ({ x: p.x / pixel, y: p.y / pixel });
  const put = (x: number, y: number, color: number, alpha = 1) =>
    lights.push({ x: Math.round(x), y: Math.round(y), color, alpha });
  const puff = (x: number, y: number, alpha: number) =>
    smoke.push({
      x: Math.round(x),
      y: Math.round(y),
      color: SMOKE,
      alpha,
      smoke: true,
    });

  l.fires.forEach((fire, f) => {
    const { x, y } = art(fire);
    for (let i = 0; i < PUFFS; i++) {
      const at = t / PUFF_MS + i / PUFFS + f * 0.37;
      const k = at % 1;
      const seed = Math.floor(at) * PUFFS + i + f * 1000;
      const px = x + DRIFT.x * k * k + (hash(seed, 3) - 0.5) * 3 * k;
      const py = y - 1 + DRIFT.y * k;
      const size = k < 0.12 ? 1 : k < 0.4 ? 2 : k < 0.75 ? 3 : 4;
      for (let dy = 0; dy < size; dy++) {
        for (let dx = 0; dx < size; dx++) {
          // Round the corners off the bigger puffs.
          const edge = (n: number) => n === 0 || n === size - 1;
          if (size > 2 && edge(dx) && edge(dy)) continue;
          puff(px + dx - size / 2, py + dy, 0.62 * (1 - k * k));
        }
      }
    }
    // Flames: they flicker between a few shapes.
    const flick = Math.floor(t / 130);
    put(x, y, FIRE[1]);
    put(x + 1, y, FIRE[2]);
    put(x - 1, y, FIRE[3], 0.8);
    if (hash(flick, f) < 0.6) put(x, y - 1, FIRE[2]);
    if (hash(flick, f + 9) < 0.35) put(x + 1, y - 1, FIRE[3]);
  });

  l.blasts.forEach((blast, b) => {
    const period = BLAST_PERIOD + b * 530;
    const n = Math.floor(t / period);
    const age = t - n * period - hash(n, 60 + b) * (period - BLAST_MS);
    if (age < 0 || age >= BLAST_MS) return;
    const { x, y } = art(blast);
    const k = age / BLAST_MS;
    const big = hash(n, 80 + b) < 0.35;
    const size = big ? 4.2 : 2.8;
    const burning = k < BURNING;
    const r = burning
      ? size * (0.5 + 0.5 * Math.sqrt(k / BURNING))
      : size * 1.1;
    const reach = Math.ceil(r);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        const rag = hash(dx * 31 + n, dy + b) * 0.35;
        const d = Math.hypot(dx, dy) / r + rag;
        if (d > 1.1) continue;
        if (burning) {
          const heat = Math.floor(d * 2.2 + (k / BURNING) * 2);
          put(x + dx, y + dy, FIRE[Math.min(FIRE.length - 1, heat)]);
        } else {
          const gone = (k - BURNING) / (1 - BURNING);
          puff(x + dx + gone * 2, y + dy - gone * 3, 0.6 * (1 - gone));
        }
      }
    }
  });

  const shoot = (
    from: readonly Point[],
    to: readonly Point[],
    [core, glow]: number[],
    seed: number,
  ) =>
    from.forEach((gun, g) => {
      const period = SHOT_PERIOD + g * 210;
      const n = Math.floor(t / period);
      const id = seed + g;
      const start = hash(n, id) * (period - BOLT_GAP_MS * BURST - BOLT_MS);
      const a = art(gun);
      const b = art(to[Math.floor(hash(id, n) * to.length)]);
      const span = Math.hypot(b.x - a.x, b.y - a.y);
      for (let i = 0; i < BURST; i++) {
        const age = t - n * period - start - i * BOLT_GAP_MS;
        if (age < 0 || age >= BOLT_MS) continue;
        if (age < 70) put(a.x, a.y, core);
        const along = (age / BOLT_MS) * span;
        for (let tail = 0; tail < 3; tail++) {
          if (along < tail) break;
          const k = (along - tail) / span;
          put(
            a.x + (b.x - a.x) * k,
            a.y + (b.y - a.y) * k,
            tail === 0 ? core : glow,
            tail === 2 ? 0.6 : 1,
          );
        }
      }
    });
  shoot(l.besiegers, [...l.defenders, ...l.blasts], TROOPS, 200);
  shoot(l.defenders, l.besiegers, GANG, 300);

  return [...smoke, ...lights];
}
