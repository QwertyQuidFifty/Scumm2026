/**
 * Walking along a network of routes (streets and paths) instead of across
 * a floor: for maps, where the player keeps to the roads like on Monkey
 * Island's map. Clicking anywhere walks to the nearest point on a route,
 * the quickest way along the network.
 *
 * Routes are polylines. Where a route's point lies on (or very near)
 * another route, the two are joined there, so crossings and T-junctions
 * only need a shared point on one of them.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Point } from "./pathfinding.ts";

/** Route points closer than this (in world units) are the same junction. */
const JOIN_DISTANCE = 6;

interface Snap {
  point: Point;
  /** The segment it lies on, as node indices. */
  a: number;
  b: number;
}

const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);

function closestOnSegment(p: Point, a: Point, b: Point): Point {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t =
    len2 === 0
      ? 0
      : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return { x: a.x + dx * t, y: a.y + dy * t };
}

export class RouteNetwork {
  private readonly nodes: Point[] = [];
  private segments: [number, number][] = [];

  constructor(routes: Point[][]) {
    for (const route of routes) {
      let prev = -1;
      for (const p of route) {
        const n = this.nodeAt(p);
        if (prev >= 0 && prev !== n) this.segments.push([prev, n]);
        prev = n;
      }
    }
    this.joinTJunctions();
  }

  /** Every segment, as pairs of points (for debug drawing and tests). */
  getSegments(): [Point, Point][] {
    return this.segments.map(([a, b]) => [
      { ...this.nodes[a] },
      { ...this.nodes[b] },
    ]);
  }

  /** The nearest point on any route. */
  nearest(p: Point): Point {
    return { ...this.snap(p).point };
  }

  /**
   * Points to walk to in turn (start excluded) to get from start to the
   * route point nearest the target. If start is off the network, the first
   * point takes him onto it.
   */
  findPath(start: Point, target: Point): Point[] | null {
    if (this.segments.length === 0) return null;
    const from = this.snap(start);
    const to = this.snap(target);

    const middle = this.sameSegment(from, to) ? [] : this.shortest(from, to);
    if (!middle) return null; // on a route that doesn't connect

    const path = [from.point, ...middle, to.point];
    // Drop points he is already standing on, and repeats.
    const out: Point[] = [];
    let at = start;
    for (const p of path) {
      if (dist(at, p) < 1) continue;
      out.push({ ...p });
      at = p;
    }
    return out.length ? out : [{ ...to.point }];
  }

  private nodeAt(p: Point): number {
    const i = this.nodes.findIndex((n) => dist(n, p) < JOIN_DISTANCE);
    if (i >= 0) return i;
    this.nodes.push({ x: p.x, y: p.y });
    return this.nodes.length - 1;
  }

  /** Split any segment that passes (almost) through another route's point. */
  private joinTJunctions(): void {
    for (let n = 0; n < this.nodes.length; n++) {
      const node = this.nodes[n];
      const next: [number, number][] = [];
      for (const [a, b] of this.segments) {
        const q = closestOnSegment(node, this.nodes[a], this.nodes[b]);
        const inside =
          a !== n &&
          b !== n &&
          dist(q, node) < JOIN_DISTANCE &&
          dist(q, this.nodes[a]) > 0.5 &&
          dist(q, this.nodes[b]) > 0.5;
        if (inside) next.push([a, n], [n, b]);
        else next.push([a, b]);
      }
      this.segments = next;
    }
  }

  private snap(p: Point): Snap {
    let best: Snap | null = null;
    let bestDist = Infinity;
    for (const [a, b] of this.segments) {
      const q = closestOnSegment(p, this.nodes[a], this.nodes[b]);
      const d = dist(p, q);
      if (d < bestDist) {
        best = { point: q, a, b };
        bestDist = d;
      }
    }
    return best!;
  }

  private sameSegment(s: Snap, t: Snap): boolean {
    return (s.a === t.a && s.b === t.b) || (s.a === t.b && s.b === t.a);
  }

  /** Junctions to pass through, by Dijkstra between two snapped points. */
  private shortest(from: Snap, to: Snap): Point[] | null {
    const n = this.nodes.length;
    const best = new Array<number>(n).fill(Infinity);
    const prev = new Array<number>(n).fill(-1);
    const done = new Array<boolean>(n).fill(false);
    best[from.a] = dist(from.point, this.nodes[from.a]);
    best[from.b] = dist(from.point, this.nodes[from.b]);

    const neighbours: { to: number; cost: number }[][] = Array.from(
      { length: n },
      () => [],
    );
    for (const [a, b] of this.segments) {
      const cost = dist(this.nodes[a], this.nodes[b]);
      neighbours[a].push({ to: b, cost });
      neighbours[b].push({ to: a, cost });
    }

    for (;;) {
      let u = -1;
      for (let i = 0; i < n; i++) {
        if (!done[i] && best[i] < Infinity && (u === -1 || best[i] < best[u]))
          u = i;
      }
      if (u === -1) break;
      done[u] = true;
      for (const { to, cost } of neighbours[u]) {
        if (best[u] + cost < best[to]) {
          best[to] = best[u] + cost;
          prev[to] = u;
        }
      }
    }

    // Finish through whichever end of the target's segment is quicker.
    const viaA = best[to.a] + dist(this.nodes[to.a], to.point);
    const viaB = best[to.b] + dist(this.nodes[to.b], to.point);
    if (!Number.isFinite(Math.min(viaA, viaB))) return null;
    let end = viaA <= viaB ? to.a : to.b;
    const route: Point[] = [];
    for (; end !== -1; end = prev[end]) route.unshift({ ...this.nodes[end] });
    return route;
  }
}
