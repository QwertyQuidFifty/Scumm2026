/**
 * The LooV's two screens: the banner, a ticker admitting the product is an
 * unlicensed, abandoned copy, and the mirror, which now and then gets
 * hijacked by an ad.
 *
 * Pure timing and content, in art pixels, so it can be tested in Node;
 * LooVScreensLayer draws it.
 */
import { pixelTextWidth } from "../sprites/pixelFont.ts";

const SEP = "   *   ";

/** What the banner scrolls, in order, then again. */
export const TICKER_MESSAGES = [
  "WELCOME TO THE LOOV",
  "THIS COPY OF LOOV IS NOT LICENSED",
  "SUPPORT FOR THIS VERSION HAS ENDED",
  "UPDATES ARE NO LONGER AVAILABLE",
  "PLEASE CONTACT YOUR ADMINISTRATOR",
  "YOUR ADMINISTRATOR HAS BEEN DISCONTINUED",
  "LOOV 2 IS NOT COMING",
  "THANK YOU FOR CHOOSING LOOV",
] as const;

export const TICKER_TEXT = TICKER_MESSAGES.join(SEP) + SEP;

/** Ticker speed, in art pixels per second. */
export const TICKER_SPEED = 18;

/**
 * Where the ticker text starts, from the left of a window `viewWidth` wide:
 * it enters at the right edge, crosses, and leaves the left before entering
 * again.
 */
export function tickerX(timeMs: number, viewWidth: number): number {
  const loop = pixelTextWidth(TICKER_TEXT) + viewWidth;
  const travelled = ((timeMs / 1000) * TICKER_SPEED) % loop;
  return Math.round(viewWidth - travelled);
}

/** The mirror's ads: up to four lines of at most ten characters. */
export const MIRROR_ADS: readonly (readonly string[])[] = [
  ["FEELING", "FLUSHED?", "DRINK", "FIZZ!"],
  ["YOUR FACE", "HERE", "$9.99/MO"],
  ["LOOV PRO", "COMING", "NEVER"],
  ["TIRED OF", "YOUR FACE?", "NEW FACES", "$4.99"],
  ["THIS SPACE", "FOR RENT"],
  ["HOT TOWELS", "IN YOUR", "AREA"],
  ["AD ENDS", "IN 999"],
];
export const MIRROR_AD_MAX_CHARS = 10;
export const MIRROR_AD_MAX_LINES = 4;

/** How long an ad holds, and how long it flickers at each end. */
export const AD_HOLD_MS = 4200;
export const AD_FLICKER_MS = 450;
const FLICKER_FRAME_MS = 70;
/** The plain mirror lasts this long between ads, at random. */
export const AD_GAP_MIN_MS = 8000;
export const AD_GAP_MAX_MS = 20000;

export interface MirrorState {
  /** The ad showing, or null for a plain mirror. */
  ad: number | null;
  /** The last ad shown, so the next is different. */
  last: number | null;
  /** When this phase started and ends. */
  start: number;
  until: number;
}

/** A plain mirror, the first ad due after a random gap. */
export function mirrorStart(nowMs: number, rand: () => number): MirrorState {
  return { ad: null, last: null, start: nowMs, until: nowMs + gap(rand) };
}

const gap = (rand: () => number) =>
  AD_GAP_MIN_MS + rand() * (AD_GAP_MAX_MS - AD_GAP_MIN_MS);

/** Moves the mirror on to its next phase once the current one is over. */
export function mirrorStep(
  state: MirrorState,
  nowMs: number,
  rand: () => number,
): MirrorState {
  if (nowMs < state.until) return state;
  if (state.ad !== null) {
    return { ad: null, last: state.ad, start: nowMs, until: nowMs + gap(rand) };
  }
  // Any ad but the last one.
  const choices = MIRROR_ADS.length - (state.last === null ? 0 : 1);
  let ad = Math.min(choices - 1, Math.floor(rand() * choices));
  if (state.last !== null && ad >= state.last) ad++;
  return { ad, last: state.last, start: nowMs, until: nowMs + AD_HOLD_MS };
}

/** Whether the ad is on screen right now: steady, flickering at its ends. */
export function mirrorAdShowing(state: MirrorState, nowMs: number): boolean {
  if (state.ad === null) return false;
  const sinceStart = nowMs - state.start;
  const toEnd = state.until - nowMs;
  const edge = Math.min(sinceStart, toEnd);
  if (edge >= AD_FLICKER_MS) return true;
  return Math.floor(sinceStart / FLICKER_FRAME_MS) % 2 === 0;
}
