/**
 * The jack-in transition, for going into a virtual place and back out:
 * the scene breaks up into scanlines and pixel noise, the screen goes
 * dark while a status line types out, the scene is swapped while it's
 * dark, then the new scene appears (from a white flash going in, out of
 * the noise coming back out).
 *
 * This is the timeline only: what to draw at a moment, as numbers. The
 * overlay (JackInOverlay) draws it, and Game swaps the stage when it says.
 * No runtime dependencies, so it can be checked in Node.
 */

export type JackDirection = "in" | "out";

/** How long each part lasts, ms. */
export const JACK_PHASES = {
  /** The old scene breaking up. */
  breakUp: 550,
  /** Dark, while the status line types out (the stage swaps at its end). */
  connect: 550,
  /** The new scene appearing. */
  reveal: 450,
} as const;

export const JACK_TOTAL_MS =
  JACK_PHASES.breakUp + JACK_PHASES.connect + JACK_PHASES.reveal;

/** When the stage is swapped: under full dark, before the reveal. */
export const JACK_SWAP_MS = JACK_PHASES.breakUp + JACK_PHASES.connect;

export const JACK_LINES: Record<JackDirection, string> = {
  in: "CONNECTING...",
  out: "DISCONNECTING...",
};

export interface JackFrame {
  /** Scanlines and pixel noise over the scene, 0..1. */
  noise: number;
  /** Black over the scene, 0..1. */
  dark: number;
  /** White flash over the scene, 0..1. */
  flash: number;
  /** The status line, typed out so far. */
  text: string;
  /** The stage should have been swapped by now. */
  swapped: boolean;
  done: boolean;
}

const clamp = (v: number) => Math.min(Math.max(v, 0), 1);

/** What the transition looks like `t` ms after it started. */
export function jackFrame(direction: JackDirection, t: number): JackFrame {
  const { breakUp, connect, reveal } = JACK_PHASES;
  const line = JACK_LINES[direction];
  if (t < breakUp) {
    const p = clamp(t / breakUp);
    // Noise builds; the last stretch also darkens towards the connect.
    return {
      noise: p,
      dark: clamp((p - 0.6) / 0.4),
      flash: 0,
      text: "",
      swapped: false,
      done: false,
    };
  }
  if (t < JACK_SWAP_MS) {
    const p = clamp((t - breakUp) / connect);
    // Type the line in the first 70%, then hold it.
    const shown = Math.ceil(clamp(p / 0.7) * line.length);
    return {
      noise: 0.35,
      dark: 1,
      flash: 0,
      text: line.slice(0, shown),
      swapped: false,
      done: false,
    };
  }
  const p = clamp((t - JACK_SWAP_MS) / reveal);
  if (direction === "in") {
    // Into the virtual: a white flash fading off the new scene.
    return {
      noise: 0,
      dark: 0,
      flash: 1 - p,
      text: "",
      swapped: true,
      done: t >= JACK_TOTAL_MS,
    };
  }
  // Back out: the real scene comes up out of the dark and the noise.
  return {
    noise: 1 - p,
    dark: 1 - p,
    flash: 0,
    text: "",
    swapped: true,
    done: t >= JACK_TOTAL_MS,
  };
}
