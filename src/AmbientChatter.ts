/**
 * Lines an NPC says on their own, without being talked to (what games
 * call barks): a shopkeeper muttering a sales pitch, a bartender calling
 * last orders.
 *
 * The first line comes a few seconds after you arrive, then one every so
 * often at a random gap. Lines come in a shuffled order, never the same
 * one twice in a row. If it isn't a good moment when a line is due
 * (someone else is speaking, a conversation is open) the NPC waits a
 * moment and tries again rather than skipping it.
 *
 * Seeded, so the same NPC chatters the same way each time.
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface ChatterTiming {
  /** Delay before the first line after arriving. */
  firstDelayMs: number;
  /** Shortest and longest gap between lines. */
  minGapMs: number;
  maxGapMs: number;
  /** How long to wait before trying again when it wasn't a good moment. */
  retryMs: number;
}

export const DEFAULT_CHATTER: ChatterTiming = {
  firstDelayMs: 4000,
  minGapMs: 11000,
  maxGapMs: 19000,
  retryMs: 1500,
};

/** Small deterministic PRNG (mulberry32). */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class AmbientChatter {
  private readonly lines: readonly string[];
  private readonly timing: ChatterTiming;
  private readonly rand: () => number;
  private order: string[] = [];
  private last?: string;
  private dueAt: number | null = null;

  constructor(
    lines: readonly string[],
    seed: number,
    timing: ChatterTiming = DEFAULT_CHATTER,
  ) {
    this.lines = lines;
    this.timing = timing;
    this.rand = random(seed);
  }

  /** When the next line is due (null until the first update). */
  nextDue(): number | null {
    return this.dueAt;
  }

  /** Hold off for a full gap (e.g. just after talking with the player). */
  postpone(now: number): void {
    this.dueAt = now + this.gap();
  }

  /**
   * The line to say now, or null. `canSpeak` says whether it's a good
   * moment; if not, a due line waits and tries again shortly.
   */
  update(now: number, canSpeak: boolean): string | null {
    if (this.lines.length === 0) return null;
    if (this.dueAt === null) {
      this.dueAt = now + this.timing.firstDelayMs;
      return null;
    }
    if (now < this.dueAt) return null;
    if (!canSpeak) {
      this.dueAt = now + this.timing.retryMs;
      return null;
    }
    this.dueAt = now + this.gap();
    return this.nextLine();
  }

  private gap(): number {
    const { minGapMs, maxGapMs } = this.timing;
    return minGapMs + this.rand() * (maxGapMs - minGapMs);
  }

  private nextLine(): string {
    if (this.order.length === 0) {
      // Shuffle a fresh round (Fisher-Yates), avoiding a repeat across the
      // boundary between rounds.
      const round = [...this.lines];
      for (let i = round.length - 1; i > 0; i--) {
        const j = Math.floor(this.rand() * (i + 1));
        [round[i], round[j]] = [round[j], round[i]];
      }
      if (round.length > 1 && round[0] === this.last) {
        [round[0], round[1]] = [round[1], round[0]];
      }
      this.order = round;
    }
    const line = this.order.shift()!;
    this.last = line;
    return line;
  }
}
