/**
 * Passers-by: people who walk the length of the street and never stop.
 *
 * Each follows a straight line through the street's vanishing point. Going
 * away, they shrink and fade into the dark at the far end; coming nearer,
 * they walk off past the bottom of the screen. They step around the player.
 *
 * This decides where everyone is; PassersByLayer draws them. No runtime
 * dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";
import type { PerspectiveRange } from "./walking.ts";

export interface StreetPath {
  /** Where the street disappears (feet position of someone far away). */
  far: Position;
  /** The front of the floor, where the lanes are spread out. */
  frontY: number;
  lanes: { minX: number; maxX: number };
  /** Feet this low are off the bottom of the screen, head and all. */
  exitY: number;
  perspective: PerspectiveRange;
}

/** Height of a character sprite at scale 1. */
const SPRITE_HEIGHT_PX = 144;
/** Below this y, people shrink faster than the floor says, to vanish. */
const VANISH_Y = 640;
/** Their size at the far end, as a fraction of what the floor says. */
const VANISH_SCALE = 0.35;
/** They fade over this much of the far end. */
const FADE_PX = 14;
/** They grow to this much of full size while walking off the bottom. */
const EXIT_GROWTH = 1.2;

/** Feet speed down the screen at full size, in px per second. */
const PACE = 30;
const MIN_PACE = 0.3;
/** How much faster the screen rushes by as they pass the camera. */
const EXIT_PACE = 4;

export const MAX_PASSERS_BY = 2;
export const GAP_MS: [number, number] = [15_000, 40_000];
export const FIRST_GAP_MS: [number, number] = [3_000, 8_000];
/** Chance that someone is already on the street when you arrive. */
const PREWARM_CHANCE = 0.6;

const SIDESTEP_PER_SECOND = 90;

export interface PasserBy {
  id: number;
  type: string;
  /** "away" walks up the street, "near" walks down it. */
  heading: "away" | "near";
  laneX: number;
  pace: number;
  /** Sideways step to get round the player, at their current distance. */
  sidestep: number;
  position: Position;
  scale: number;
  alpha: number;
}

export function scaleAt(path: StreetPath, y: number): number {
  const { minY, maxY, minScale, maxScale } = path.perspective;
  const t = Math.max(0, Math.min(1, (y - minY) / (maxY - minY)));
  const floor = minScale + t * (maxScale - minScale);
  if (y < VANISH_Y) {
    const v = Math.max(0, (y - path.far.y) / (VANISH_Y - path.far.y));
    return floor * (VANISH_SCALE + (1 - VANISH_SCALE) * v);
  }
  if (y > path.frontY) {
    const n = Math.min(1, (y - path.frontY) / (path.exitY - path.frontY));
    return floor * (1 + (EXIT_GROWTH - 1) * n);
  }
  return floor;
}

export function alphaAt(path: StreetPath, y: number): number {
  return Math.max(0, Math.min(1, (y - path.far.y) / FADE_PX));
}

/** x on a lane at a given y (lanes meet at the vanishing point). */
export function laneXAt(path: StreetPath, laneX: number, y: number): number {
  const t = (y - path.far.y) / (path.frontY - path.far.y);
  return path.far.x + (laneX - path.far.x) * t;
}

function paceAt(path: StreetPath, y: number): number {
  const full = path.perspective.maxScale;
  if (y <= path.frontY)
    return PACE * Math.max(MIN_PACE, scaleAt(path, y) / full);
  const n = Math.min(1, (y - path.frontY) / (path.exitY - path.frontY));
  return PACE * (1 + (EXIT_PACE - 1) * Math.min(1, n * 3));
}

export class PassersBy {
  readonly people: PasserBy[] = [];
  private readonly path: StreetPath;
  private readonly types: string[];
  private readonly random: () => number;
  private untilNext: number;
  private nextId = 1;
  private lastType = "";

  constructor(path: StreetPath, types: string[], random: () => number) {
    this.path = path;
    this.types = types;
    this.random = random;
    this.untilNext = this.between(FIRST_GAP_MS);
  }

  /** Empty the street; with `prewarm`, someone may be part-way along it. */
  reset(prewarm: boolean): void {
    this.people.length = 0;
    this.untilNext = this.between(FIRST_GAP_MS);
    if (!prewarm || this.random() >= PREWARM_CHANCE) return;
    const person = this.spawn();
    const { far, frontY } = this.path;
    person.position.y = far.y + (frontY - far.y) * this.between([0.3, 0.8]);
    this.place(person);
  }

  /** Move everyone on. New people only set out while `canSpawn`. */
  update(dtMs: number, canSpawn: boolean, player?: Position): void {
    if (canSpawn) {
      this.untilNext -= dtMs;
      if (this.untilNext <= 0) {
        if (this.people.length < MAX_PASSERS_BY) this.spawn();
        this.untilNext = this.between(GAP_MS);
      }
    }
    const { far, exitY } = this.path;
    for (const person of this.people) {
      const step =
        (paceAt(this.path, person.position.y) * person.pace * dtMs) / 1000;
      person.position.y += person.heading === "near" ? step : -step;
      this.stepAround(person, dtMs, player);
      this.place(person);
    }
    for (let i = this.people.length - 1; i >= 0; i--) {
      const { y } = this.people[i].position;
      if (y <= far.y || y >= exitY) this.people.splice(i, 1);
    }
  }

  private spawn(): PasserBy {
    const others = this.types.filter((t) => t !== this.lastType);
    const pool = others.length ? others : this.types;
    const type = pool[Math.floor(this.random() * pool.length)];
    this.lastType = type;
    const heading = this.random() < 0.5 ? "away" : "near";
    const { lanes, far, exitY } = this.path;
    const person: PasserBy = {
      id: this.nextId++,
      type,
      heading,
      laneX: this.between([lanes.minX, lanes.maxX]),
      pace: this.between([0.85, 1.25]),
      sidestep: 0,
      position: { x: 0, y: heading === "near" ? far.y + 0.1 : exitY - 0.1 },
      scale: 1,
      alpha: 1,
    };
    this.place(person);
    this.people.push(person);
    return person;
  }

  /** Ease sideways off the player, and back to the lane once past. */
  private stepAround(
    person: PasserBy,
    dtMs: number,
    player: Position | undefined,
  ): void {
    let wanted = 0;
    if (player) {
      const { x, y } = person.position;
      const height = scaleAt(this.path, y) * SPRITE_HEIGHT_PX;
      const room = height * 0.45 + 6; // two half-widths and a bit
      const lane = laneXAt(this.path, person.laneX, y);
      const ahead = person.heading === "near" ? player.y - y : y - player.y;
      const close = ahead > -height * 0.15 && ahead < height * 0.35;
      if (close && Math.abs(lane - player.x) < room) {
        const side = x >= player.x ? 1 : -1;
        wanted = player.x + side * room - lane;
      }
    }
    const most = (SIDESTEP_PER_SECOND * person.pace * dtMs) / 1000;
    const change = wanted - person.sidestep;
    person.sidestep += Math.max(-most, Math.min(most, change));
  }

  private place(person: PasserBy): void {
    const { y } = person.position;
    person.position.x = laneXAt(this.path, person.laneX, y) + person.sidestep;
    person.scale = scaleAt(this.path, y);
    person.alpha = alphaAt(this.path, y);
  }

  private between([min, max]: [number, number]): number {
    return min + this.random() * (max - min);
  }
}
