/**
 * The scrapyard siege's battle: what's in the air at any moment. The
 * troops fire bursts into the yard, the mortar lobs shells, and the
 * defenders shoot back and lob tyres, packed with something, that drop
 * behind the parapet and go off.
 *
 * Everything is worked out from the time alone, so there is no state to
 * keep or clear up, and from points in game coordinates, so a new painting
 * only needs the points moved (BATTLE in stages/scrapyardLayout).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import { hash } from "./mapLights.ts";

export interface Point {
  x: number;
  y: number;
}
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface BattleLayout {
  muzzles: readonly Point[];
  mortar: Point;
  targets: readonly Point[];
  nests: readonly Point[];
  /** Where the defenders' shots can land. */
  hits: readonly Point[];
  /** The parapet's top: the yard is out of sight below it. */
  edgeY: number;
  /** Nothing is fired across these. */
  near: readonly Box[];
}

export type Side = "troops" | "yard";

/** Someone firing, and everything they can hit without crossing `near`. */
interface Lane {
  from: Point;
  side: Side;
  targets: Point[];
  period: number;
  seed: number;
}
export interface BattlePlan {
  shooters: Lane[];
  mortar: Lane;
  throwers: Lane[];
}

/** Things in the air or going off. `k` runs 0 to 1 over each one's life. */
export interface BattleMoment {
  bolts: { from: Point; to: Point; k: number; side: Side }[];
  flashes: { at: Point; side: Side | "mortar" }[];
  sparks: { at: Point; k: number; side: Side }[];
  /** `rising`: from behind the parapet, `at` being its top. */
  blasts: {
    at: Point;
    k: number;
    size: number;
    seed: number;
    rising?: boolean;
  }[];
  shells: { at: Point }[];
  tyres: { at: Point; turn: number }[];
}

const BOLT_MS = 320;
const BOLT_GAP_MS = 150;
const BURST = 4;
const FLASH_MS = 70;
const SPARK_MS = 260;
/** Chance that a burst sets something off. */
const BLAST_CHANCE = 0.5;
export const BLAST_MS = 3000;
const BLAST_SIZE = 8;
const SHELL_MS = 1500;
const SHELL_PERIOD = 6500;
const SHELL_BLAST_SIZE = 14;
const SHELL_RISE = 190;
const TYRE_MS = 1700;
const TYRE_PERIOD = 10000;
const TYRE_RISE = 150;
/** How far below the parapet's top a tyre falls, out of sight. */
const TYRE_DROP = 70;
/** From landing to going off. */
const FUSE_MS = 450;
const TYRE_BLAST_SIZE = 12;
/** Share of turns each shooter sits out. */
const PAUSE_CHANCE = 0.12;

/** The furthest sideways anyone aims: they fire ahead, not along the wall. */
const MAX_SIDEWAYS = 480;

const lerp = (a: Point, b: Point, k: number): Point => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

/** A lobbed thing's place, `rise` above the straight line at its highest. */
export function lob(a: Point, b: Point, k: number, rise: number): Point {
  const p = lerp(a, b, k);
  return { x: p.x, y: p.y - rise * 4 * k * (1 - k) };
}

/** Whether a path (straight, or lobbed) keeps clear of the boxes. */
export function pathIsClear(
  a: Point,
  b: Point,
  boxes: readonly Box[],
  rise = 0,
): boolean {
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const p = lob(a, b, i / steps, rise);
    const inside = (r: Box) =>
      p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1;
    if (boxes.some(inside)) return false;
  }
  return true;
}

export function planBattle(l: BattleLayout): BattlePlan {
  const lane = (
    from: Point,
    side: Side,
    at: readonly Point[],
    period: number,
    seed: number,
    rise = 0,
    reach = MAX_SIDEWAYS,
  ): Lane => ({
    from,
    side,
    period,
    seed,
    targets: at.filter(
      (t) =>
        Math.abs(t.x - from.x) <= reach && pathIsClear(from, t, l.near, rise),
    ),
  });
  const behindWall = l.hits.map((h) => ({ x: h.x, y: l.edgeY + TYRE_DROP }));
  const armed = (x: Lane) => x.targets.length > 0;
  return {
    shooters: [
      ...l.muzzles.map((m, i) =>
        lane(m, "troops", l.targets, 1700 + i * 290, 11 + i),
      ),
      ...l.nests.map((n, i) => lane(n, "yard", l.hits, 2300 + i * 370, 41 + i)),
    ].filter(armed),
    mortar: lane(
      l.mortar,
      "troops",
      l.targets,
      SHELL_PERIOD,
      71,
      SHELL_RISE,
      900,
    ),
    throwers: l.nests
      .map((n, i) =>
        lane(n, "yard", behindWall, TYRE_PERIOD + i * 1700, 91 + i, TYRE_RISE),
      )
      .filter(armed),
  };
}

/**
 * A lane's turns that could still be showing at `t`: when each began, its
 * target, and a seed of its own.
 */
function turns(lane: Lane, t: number, lasting: number) {
  const out: { age: number; to: Point; seed: number }[] = [];
  if (lane.targets.length === 0) return out;
  const last = Math.floor(t / lane.period);
  const first = Math.max(0, Math.floor((t - lasting) / lane.period) - 1);
  for (let n = first; n <= last; n++) {
    const jitter = hash(lane.seed, n) * lane.period * 0.4;
    const age = t - n * lane.period - jitter;
    if (age < 0 || age > lasting) continue;
    const pick = Math.floor(hash(n, lane.seed) * lane.targets.length);
    out.push({ age, to: lane.targets[pick], seed: lane.seed * 1000 + n });
  }
  return out;
}

/**
 * Everything showing at a time (ms). `drift` is how far the yard has
 * slipped sideways against the overpass as the view panned.
 */
export function battleAt(plan: BattlePlan, t: number, drift = 0): BattleMoment {
  const now: BattleMoment = {
    bolts: [],
    flashes: [],
    sparks: [],
    blasts: [],
    shells: [],
    tyres: [],
  };
  const inYard = (p: Point): Point => ({ x: p.x + drift, y: p.y });
  const burstMs = BOLT_GAP_MS * (BURST - 1) + BOLT_MS;

  const blast = (at: Point, age: number, size: number, seed: number) => {
    if (age >= 0 && age < BLAST_MS) {
      now.blasts.push({ at, k: age / BLAST_MS, size, seed });
    }
  };

  for (const lane of plan.shooters) {
    const ours = lane.side === "troops";
    const from = ours ? lane.from : inYard(lane.from);
    for (const turn of turns(lane, t, burstMs + BLAST_MS)) {
      const { age, seed } = turn;
      const to = ours ? inYard(turn.to) : turn.to;
      if (hash(seed, 1) < PAUSE_CHANCE) continue;
      for (let i = 0; i < BURST; i++) {
        const fired = age - i * BOLT_GAP_MS;
        if (fired < 0) continue;
        if (fired < FLASH_MS) {
          now.flashes.push({ at: from, side: lane.side });
        }
        if (fired < BOLT_MS) {
          const k = fired / BOLT_MS;
          now.bolts.push({ from, to, k, side: lane.side });
        } else if (fired < BOLT_MS + SPARK_MS) {
          const k = (fired - BOLT_MS) / SPARK_MS;
          now.sparks.push({ at: to, k, side: lane.side });
        }
      }
      // Only the yard blows up: he's standing on the other side.
      if (ours && hash(seed, 2) < BLAST_CHANCE) {
        blast(to, age - burstMs, BLAST_SIZE, seed);
      }
    }
  }

  for (const turn of turns(plan.mortar, t, SHELL_MS + BLAST_MS)) {
    const { age, seed } = turn;
    const to = inYard(turn.to);
    const from = plan.mortar.from;
    if (age < FLASH_MS * 2) now.flashes.push({ at: from, side: "mortar" });
    if (age < SHELL_MS) {
      now.shells.push({ at: lob(from, to, age / SHELL_MS, SHELL_RISE) });
    }
    blast(to, age - SHELL_MS, SHELL_BLAST_SIZE, seed);
  }

  for (const lane of plan.throwers) {
    const lasting = TYRE_MS + FUSE_MS + BLAST_MS;
    for (const { age, to, seed } of turns(lane, t, lasting)) {
      if (age < TYRE_MS) {
        const k = age / TYRE_MS;
        now.tyres.push({
          at: lob(inYard(lane.from), to, k, TYRE_RISE),
          turn: Math.floor(age / 90),
        });
      } else {
        const k = (age - TYRE_MS - FUSE_MS) / BLAST_MS;
        if (k < 0 || k >= 1) continue;
        const at = { x: to.x, y: to.y - TYRE_DROP };
        const size = TYRE_BLAST_SIZE;
        now.blasts.push({ at, k, size, seed, rising: true });
      }
    }
  }
  return now;
}
