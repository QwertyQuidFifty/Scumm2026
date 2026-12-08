/**
 * People going about their business on the overworld map: a few tiny
 * figures who come out of the places on the map (and the roads off its
 * edges), walk the routes, stop here and there, and go into another
 * place, where they disappear. New people keep coming out to take their
 * place. They are slower than the player and only there for life;
 * nothing about them can be clicked.
 *
 * This decides where everyone is; MapWalkersLayer draws them. No runtime
 * dependencies, so it can be unit-tested in Node.
 */
import type { Point } from "./pathfinding.ts";
import { RouteNetwork } from "./routes.ts";
import { facingFor, type Facing } from "./walking.ts";

export const MAP_WALKER_COUNT = 6;
/** Walking speed in world units per second (the player does 90 on the map). */
export const SPEED_RANGE: [number, number] = [20, 32];
/** How long they stop at a spot along the way, ms. */
export const PAUSE_MS: [number, number] = [1_500, 6_000];
/** Chance that, setting off again, they head into a place. */
export const LEAVE_CHANCE = 0.45;
/** Fading in coming out of a place, and out going into one, ms. */
export const FADE_MS = 700;
/** Wait before someone new comes out, once there's room, ms. */
export const ARRIVAL_GAP_MS: [number, number] = [2_000, 7_000];

export interface MapWalker {
  id: number;
  /** Which kind of person (picks their look). */
  type: string;
  position: Point;
  /** Points still to walk to, in turn. Empty while stopped. */
  path: Point[];
  /** World units per second. */
  speed: number;
  /** Time left standing still before setting off, ms. */
  waitMs: number;
  facing: Facing;
  /** 0 (not there) to 1. */
  alpha: number;
  /** Coming out of a place, fading in. */
  arriving: boolean;
  /** Heading into a place; fades out on getting there. */
  leaving: boolean;
}

const between = (random: () => number, [lo, hi]: [number, number]) =>
  lo + random() * (hi - lo);

export class MapWalkers {
  readonly people: MapWalker[] = [];
  private readonly network: RouteNetwork;
  private readonly segments: [Point, Point][];
  private readonly total: number;
  /** Where people come out and go in: on the routes. */
  private readonly doors: Point[];
  private readonly types: string[];
  private readonly random: () => number;
  private readonly count: number;
  private nextId = 0;
  private arrivalMs = 0;

  constructor(
    routes: Point[][],
    doors: Point[],
    types: string[],
    random: () => number,
    count = MAP_WALKER_COUNT,
  ) {
    this.types = types;
    this.random = random;
    this.count = count;
    this.network = new RouteNetwork(routes);
    this.segments = this.network.getSegments();
    this.total = this.segments.reduce((sum, [a, b]) => sum + len(a, b), 0);
    this.doors = doors.map((d) => this.network.nearest(d));
  }

  /** Scatter everyone over the routes, as if they'd been about a while. */
  reset(): void {
    this.people.length = 0;
    for (let i = 0; i < this.count; i++) {
      const person = this.newPerson(this.randomSpot());
      person.alpha = 1;
      person.arriving = false;
      person.waitMs = this.random() * PAUSE_MS[1];
      this.people.push(person);
    }
    this.arrivalMs = between(this.random, ARRIVAL_GAP_MS);
  }

  /** Move everyone on by dt ms. */
  update(dtMs: number): void {
    for (const person of this.people) this.step(person, dtMs);
    // Gone into a place: off the map.
    for (let i = this.people.length - 1; i >= 0; i--) {
      const p = this.people[i];
      if (p.leaving && p.path.length === 0 && p.alpha <= 0) {
        this.people.splice(i, 1);
      }
    }
    // Room for someone else: in a while, they come out of a place.
    if (this.people.length < this.count && this.doors.length > 0) {
      this.arrivalMs -= dtMs;
      if (this.arrivalMs <= 0) {
        const door = this.doors[Math.floor(this.random() * this.doors.length)];
        this.people.push(this.newPerson(door));
        this.arrivalMs = between(this.random, ARRIVAL_GAP_MS);
      }
    }
  }

  private newPerson(at: Point): MapWalker {
    return {
      id: this.nextId++,
      type: this.types[Math.floor(this.random() * this.types.length)],
      position: { ...at },
      path: [],
      speed: between(this.random, SPEED_RANGE),
      waitMs: 0,
      facing: this.random() < 0.5 ? "left" : "right",
      alpha: 0,
      arriving: true,
      leaving: false,
    };
  }

  private step(person: MapWalker, dtMs: number): void {
    const fade = dtMs / FADE_MS;
    if (person.arriving) {
      person.alpha = Math.min(1, person.alpha + fade);
      if (person.alpha >= 1) person.arriving = false;
    }
    if (person.leaving && person.path.length === 0) {
      person.alpha = Math.max(0, person.alpha - fade);
      return;
    }

    if (person.path.length === 0) {
      person.waitMs -= dtMs;
      if (person.waitMs > 0) return;
      this.setOff(person);
      if (person.path.length === 0) return;
    }

    let left = (person.speed * dtMs) / 1000;
    while (left > 0 && person.path.length > 0) {
      const next = person.path[0];
      const dx = next.x - person.position.x;
      const dy = next.y - person.position.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.5) person.facing = facingFor(dx, dy, 1);
      if (d <= left) {
        person.position = { ...next };
        person.path.shift();
        left -= d;
      } else {
        person.position = {
          x: person.position.x + (dx / d) * left,
          y: person.position.y + (dy / d) * left,
        };
        left = 0;
      }
    }
    if (person.path.length === 0 && !person.leaving) {
      person.waitMs = between(this.random, PAUSE_MS);
    }
  }

  /** Pick where to go next: a spot along the way, or into a place. */
  private setOff(person: MapWalker): void {
    const doors = this.doors.filter((d) => len(d, person.position) > 40);
    const leaving =
      !person.arriving && doors.length > 0 && this.random() < LEAVE_CHANCE;
    const target = leaving
      ? doors[Math.floor(this.random() * doors.length)]
      : this.randomSpot();
    const path = this.network.findPath(person.position, target);
    if (!path || path.length === 0) {
      person.waitMs = PAUSE_MS[0];
      return;
    }
    person.path = path;
    person.leaving = leaving;
  }

  /** A point anywhere on the routes, evenly spread along their length. */
  private randomSpot(): Point {
    let at = this.random() * this.total;
    for (const [a, b] of this.segments) {
      const l = len(a, b);
      if (at <= l) {
        const t = l === 0 ? 0 : at / l;
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      at -= l;
    }
    const [, last] = this.segments[this.segments.length - 1];
    return { ...last };
  }
}

const len = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
