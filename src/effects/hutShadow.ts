/**
 * The shadow of whoever is on shift in the sentry hut by POST 7, seen
 * through its lit window: shuffling about, on the phone, sipping tea, now
 * and then out of sight. Only ever a shadow; you never see who it is.
 *
 * Everything is worked out from the time alone, so there is no state to
 * keep. Positions are in art pixels.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import { hash } from "./mapLights.ts";

export interface ArtBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export type ShadowDoing =
  | "standing"
  | "talking"
  | "sipping"
  | "away"
  /** Talking to the brush, through the window. */
  | "answering";

export interface ShadowMoment {
  doing: ShadowDoing;
  /** The middle of the head, in art pixels. */
  x: number;
  /** Rows the head has dropped by, as it talks. */
  bob: number;
}

/** How long each spell of doing something lasts, ms. */
export const SPELL_MS = 4200;
/**
 * How long a sideways step of one art pixel takes, ms: quick enough to
 * cross from one side out of sight to the other within a spell.
 */
const STEP_MS = 200;
const BOB_MS = 170;

/** What it does in spell `n`. */
function spell(n: number): ShadowDoing {
  const roll = hash(n, 7701);
  if (roll < 0.42) return "talking";
  if (roll < 0.6) return "sipping";
  if (roll < 0.9) return "standing";
  return "away";
}

/** Where it stands in spell `n`: a few spots across the window. */
function spot(window: ArtBox, n: number): number {
  const left = window.x0 + 2;
  const right = window.x1 - 2;
  return left + Math.floor(hash(n, 7703) * (right - left + 1));
}

/** Where things off to the side go when it's away. */
const offSide = (window: ArtBox, n: number): number =>
  hash(n, 7707) < 0.5 ? window.x0 - 5 : window.x1 + 5;

/**
 * @param speaking it's talking to the brush: at the window whatever it was
 *   doing, its head bobbing, no phone
 */
export function hutShadowAt(
  window: ArtBox,
  t: number,
  speaking = false,
): ShadowMoment {
  const n = Math.floor(t / SPELL_MS);
  const doing = spell(n);
  const into = t - n * SPELL_MS;
  const where = (m: number) =>
    spell(m) === "away" ? offSide(window, m) : spot(window, m);
  // It walks from where it was over to where this spell has it.
  const from = where(n - 1);
  const to = where(n);
  const steps = Math.floor(into / STEP_MS);
  const x = from + Math.sign(to - from) * Math.min(Math.abs(to - from), steps);
  const bobbing = hash(Math.floor(t / BOB_MS), n) < 0.5 ? 1 : 0;
  if (speaking) {
    const inside = Math.max(window.x0 + 2, Math.min(window.x1 - 2, x));
    return { doing: "answering", x: inside, bob: bobbing };
  }
  return { doing, x, bob: doing === "talking" ? bobbing : 0 };
}

/** Its art pixels, cut to the window. */
export function shadowPixels(
  window: ArtBox,
  { doing, x, bob }: ShadowMoment,
): [number, number][] {
  const top = window.y0 + 1 + bob;
  const out: [number, number][] = [];
  const add = (dx0: number, dx1: number, y: number) => {
    for (let dx = dx0; dx <= dx1; dx++) out.push([x + dx, y]);
  };
  add(0, 1, top); // the head, round on top
  for (let r = 1; r <= 3; r++) add(-1, 2, top + r);
  add(0, 1, top + 4); // the neck
  add(-3, 4, top + 5); // the shoulders
  for (let y = top + 6; y <= window.y1; y++) add(-3, 4, y);
  if (doing === "talking") {
    // A hand up at the ear, holding the phone.
    out.push([x - 2, top + 1], [x - 2, top + 2], [x - 3, top + 3]);
    out.push([x - 3, top + 4]);
  }
  if (doing === "sipping") {
    // The glass up at the mouth, the arm under it.
    out.push([x + 3, top + 2], [x + 3, top + 3], [x + 4, top + 2]);
    out.push([x + 4, top + 3], [x + 4, top + 4]);
  }
  return out.filter(
    ([px, py]) =>
      px >= window.x0 && px <= window.x1 && py >= window.y0 && py <= window.y1,
  );
}
