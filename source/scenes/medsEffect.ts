/**
 * The meds kicking in: for a while after a drowsy pill he is visibly
 * drugged, and a gnat that bites him in that time falls asleep (see
 * gnats.ts). Then they wear off, and he has to take another.
 *
 * The clock only runs during free play; Game decides when that is. The
 * time left is kept in the save as a flag.
 *
 * No runtime dependencies, so it can be checked in Node.
 */

/** How long a pill works, ms. */
export const MEDS_MS = 30_000;
/** The effect builds up over this long... */
export const EASE_IN_MS = 2_500;
/** ...and fades over the last stretch. */
export const FADE_OUT_MS = 4_000;
/** The time left, kept in the save while the meds work. */
export const MEDS_LEFT_FLAG = "meds_left_ms";

export const MEDS_WORN_OFF_LINE =
  "...And the fog lifts. Back to my usual razor-sharp self.";

export class MedsClock {
  private leftMs = 0;

  get active(): boolean {
    return this.leftMs > 0;
  }

  get remainingMs(): number {
    return this.leftMs;
  }

  /** A fresh pill: the full dose. */
  start(): void {
    this.leftMs = MEDS_MS;
  }

  /** Pick up where a save left off. */
  resume(leftMs: number): void {
    this.leftMs = Math.max(0, Math.min(MEDS_MS, leftMs));
  }

  /** Over at once (a gnat drank the dose). */
  stop(): void {
    this.leftMs = 0;
  }

  /** Run the clock; true the moment it wears off. */
  tick(dtMs: number): boolean {
    if (this.leftMs <= 0) return false;
    this.leftMs = Math.max(0, this.leftMs - dtMs);
    return this.leftMs === 0;
  }

  /** How strongly it shows, 0..1: easing in, holding, fading out. */
  strength(): number {
    if (this.leftMs <= 0) return 0;
    const elapsed = MEDS_MS - this.leftMs;
    const easeIn = Math.min(1, elapsed / EASE_IN_MS);
    const fadeOut = Math.min(1, this.leftMs / FADE_OUT_MS);
    const s = Math.min(easeIn, fadeOut);
    return s * s * (3 - 2 * s);
  }
}

/**
 * The time left on loading a save: what it says, or a full dose for an
 * older save that only knew he was drowsy.
 */
export function medsLeftOnLoad(drowsy: boolean, savedLeft: unknown): number {
  if (!drowsy) return 0;
  if (typeof savedLeft === "number" && savedLeft > 0) {
    return Math.min(MEDS_MS, savedLeft);
  }
  return MEDS_MS;
}

export interface DruggedLook {
  /** Sideways sway, in world units at full size (scale 1). */
  swayX: number;
  /** Dip of a droopy nod, world units at full size. */
  nodY: number;
  /** The double-vision echo: how far off to the side, and how solid. */
  echoX: number;
  echoAlpha: number;
  /** Colour to multiply him by, 0xRRGGBB. */
  tint: number;
}

export const NO_LOOK: DruggedLook = {
  swayX: 0,
  nodY: 0,
  echoX: 0,
  echoAlpha: 0,
  tint: 0xffffff,
};

/** Seconds between droopy nods, and how long one lasts. */
const NOD_EVERY_MS = 4_200;
const NOD_MS = 900;

/** How drugged he looks at a moment (ms), at a strength from 0 to 1. */
export function druggedLook(timeMs: number, strength: number): DruggedLook {
  if (strength <= 0) return NO_LOOK;
  const t = timeMs / 1000;
  // A slow, lazy sway, a little uneven.
  const sway = Math.sin(t * 1.7) * 0.75 + Math.sin(t * 0.63 + 1) * 0.25;
  // Now and then the head drops and jerks back up.
  const phase = (timeMs % NOD_EVERY_MS) / NOD_MS;
  const nod = phase < 1 ? Math.sin(phase * Math.PI) ** 2 : 0;
  // He doubles up: a ghost of him drifting off to one side and back.
  const drift = Math.sin(t * 0.9) * 0.7 + Math.sin(t * 0.37 + 2) * 0.3;
  // Colours drift between a sickly lilac and a pale green.
  const hue = 0.5 + 0.5 * Math.sin(t * 0.8);
  const full = mix(0xc49cff, 0xa6f0b2, hue);
  return {
    swayX: sway * 5 * strength,
    nodY: nod * 4 * strength,
    echoX: drift * 24 * strength,
    echoAlpha: 0.32 * strength,
    tint: mix(0xffffff, full, strength),
  };
}

/** Blend two colours, 0 → a, 1 → b. */
export function mix(a: number, b: number, k: number): number {
  const ch = (c: number, s: number) => (c >> s) & 0xff;
  const one = (s: number) =>
    Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k) << s;
  return one(16) | one(8) | one(0);
}

/** Multiply two colours (a tint on top of the lighting's tint). */
export function multiply(a: number, b: number): number {
  const ch = (c: number, s: number) => (c >> s) & 0xff;
  const one = (s: number) => Math.round((ch(a, s) * ch(b, s)) / 255) << s;
  return one(16) | one(8) | one(0);
}
