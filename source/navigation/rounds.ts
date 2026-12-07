/**
 * Rounds: an NPC busy at work, moving between a few spots (Jake along his
 * counter). They pause at each spot, facing their work, then walk to a
 * different one. Anything that needs their attention holds the rounds.
 *
 * Pure and seeded, so it can be unit-tested in Node.
 */
import type { Facing } from "./walking.ts";

export interface Stop {
  x: number;
  y: number;
  /** Ways they may face while working here (picked at random). */
  facings: Facing[];
}

/** How long they stay at a spot, [min, max] ms. */
export const ROUNDS_PAUSE_MS: [number, number] = [4000, 9000];

export class Rounds {
  private readonly stops: Stop[];
  private readonly random: () => number;
  private at: number;
  /** When to set off for the next spot (null: not started yet). */
  private leaveAt: number | null = null;

  constructor(stops: Stop[], random: () => number, startAt = 0) {
    this.stops = stops;
    this.random = random;
    this.at = Math.min(Math.max(0, startAt), stops.length - 1);
  }

  /** The spot they are at, or heading for. */
  current(): Stop {
    return this.stops[this.at];
  }

  /**
   * Where to walk now, if it's time to move on (call while they stand idle
   * and nothing holds them); null to stay put.
   */
  next(now: number): Stop | null {
    if (this.stops.length < 2) return null;
    if (this.leaveAt === null) this.leaveAt = now + this.pause();
    if (now < this.leaveAt) return null;
    // Any other spot, so they always move.
    const pick = Math.floor(this.random() * (this.stops.length - 1));
    this.at = pick >= this.at ? pick + 1 : pick;
    this.leaveAt = null;
    return this.stops[this.at];
  }

  /** They have reached the spot: which way to face while working there. */
  arrived(now: number): Facing {
    const { facings } = this.current();
    this.leaveAt = now + this.pause();
    return facings[Math.floor(this.random() * facings.length)] ?? "up";
  }

  /** Something needs them: don't set off before `until`. */
  hold(until: number): void {
    this.leaveAt = Math.max(this.leaveAt ?? 0, until);
  }

  private pause(): number {
    const [min, max] = ROUNDS_PAUSE_MS;
    return min + this.random() * (max - min);
  }
}
