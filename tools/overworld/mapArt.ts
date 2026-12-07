/**
 * Generator for the overworld map: a section of the city at night, seen
 * from above, as pixel art at the game's 4-unit pixel size (256 x 192 art
 * pixels for a 1024 x 768 screen).
 *
 * Most of it is the sprawl of the Wilds: dark blocks, roads, scattered
 * signs, a canal. The north-east corner is the Haven, a clean, bright grid
 * of towers behind a curved wall with one lit gate; just outside the gate,
 * Spawn Point, a dense knot of neon. The south-west corner is the Noobish
 * lands, darker, with real woods, hills, the river and a few huts with
 * warm lamps. A small, dim scrapyard sits in the south-east of the city.
 *
 * Every surface is a material ramp (dark to light) picked per pixel with
 * ordered dithering, like the bar's code-drawn background. Lights are
 * painted directly. Deterministic, no runtime dependencies.
 *
 * Its positions (Spawn Point, the gate, the wall) are in
 * placeholderLayout.ts. The game now uses the repainted map instead
 * (tools/overworld/dither_generated.py); this is the fallback.
 */
import { bayerThreshold, ditherLevel } from "../../src/sprites/dither.ts";
import {
  HAVEN,
  MAP_H,
  MAP_W,
  MAP_LAYOUT as L,
  NOOB_LANDS,
  depthInside,
  edgePoint,
} from "./placeholderLayout.ts";

/** Pixels inside the Haven wall (negative outside). */
const havenDepth = (x: number, y: number) => depthInside(HAVEN, x, y);

type Rgb = [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

const RAMPS = {
  ground: [0x07070c, 0x0d0c14, 0x15131e, 0x1e1b29],
  block: [0x0b0a12, 0x15131f, 0x221e2f, 0x302a40, 0x40384f],
  road: [0x1a1824, 0x26232f, 0x34303f, 0x464050, 0x5a5262],
  forest: [0x020604, 0x061009, 0x0b1a0e, 0x122614, 0x1b331b],
  field: [0x06090a, 0x0b120e, 0x121c14, 0x1a2618],
  water: [0x03060e, 0x060d1c, 0x0b162c, 0x13223e, 0x1e3456],
  rust: [0x0c0908, 0x16100c, 0x221812, 0x302218, 0x3e2c20],
  haven: [0x1e2432, 0x2a3242, 0x384254, 0x4a5468, 0x5e6a80],
  tower: [0x2c3248, 0x3c4460, 0x525c7e, 0x6e7aa0, 0x96a2c4],
  park: [0x0e1c14, 0x16281a, 0x203a22, 0x2c4c2a],
  wall: [0x2c2a34, 0x46424e, 0x625c6a, 0x847c8a, 0xa8a0ae],
  hut: [0x0c0806, 0x1a100a, 0x2a1a10, 0x3c2616],
};
type Material = keyof typeof RAMPS;

function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth value noise in [0, 1]. */
function noise(x: number, y: number, scale: number, seed: number): number {
  const fx = x / scale;
  const fy = y / scale;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(x0, y0, seed);
  const b = hash(x0 + 1, y0, seed);
  const c = hash(x0, y0 + 1, seed);
  const d = hash(x0 + 1, y0 + 1, seed);
  const top = a + (b - a) * s(tx);
  const bottom = c + (d - c) * s(tx);
  return top + (bottom - top) * s(ty);
}

class Canvas {
  readonly mat: Material[] = new Array(MAP_W * MAP_H).fill("ground");
  readonly shade = new Float32Array(MAP_W * MAP_H).fill(0.4);
  readonly emit = new Int32Array(MAP_W * MAP_H).fill(-1);

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;
  }

  set(x: number, y: number, m: Material, shade: number): void {
    if (!this.inside(x, y)) return;
    const i = y * MAP_W + x;
    this.mat[i] = m;
    this.shade[i] = shade;
    this.emit[i] = -1;
  }

  get(x: number, y: number): Material | undefined {
    return this.inside(x, y) ? this.mat[y * MAP_W + x] : undefined;
  }

  glow(x: number, y: number, color: number): void {
    if (this.inside(x, y)) this.emit[y * MAP_W + x] = color;
  }

  rect(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    m: Material,
    shade: number,
  ): void {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) this.set(x, y, m, shade);
    }
  }
}

/** A thick line of a material (roads, rivers), with a little wobble. */
function path(
  c: Canvas,
  points: [number, number][],
  width: number,
  m: Material,
  shade: number,
  wobble = 0,
): void {
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      const w = width + (wobble ? (noise(x, y, 6, 9) - 0.5) * wobble : 0);
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w) {
            const px = Math.round(x + dx);
            const py = Math.round(y + dy);
            const edge = Math.hypot(dx, dy) / Math.max(w, 0.5);
            c.set(px, py, m, shade + (1 - edge) * 0.25);
          }
        }
      }
    }
  }
}

// ------------------------------------------------------------------ land

function groundAndNature(c: Canvas): void {
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const n = noise(x, y, 14, 1);
      // The Noob corner (with a ragged edge): woods and fields; the rest
      // is city ground.
      const ragged = (noise(x, y, 9, 2) - 0.5) * 14;
      if (depthInside(NOOB_LANDS, x, y) + ragged > 0) {
        const woods = noise(x, y, 10, 3) + noise(x, y, 4, 4) * 0.35;
        if (woods > 0.62) {
          // Tree crowns: lighter tops, dark gaps.
          const crown = noise(x, y, 2.2, 5);
          c.set(x, y, "forest", 0.15 + crown * 0.75);
        } else {
          c.set(x, y, "field", 0.25 + n * 0.45);
        }
      } else {
        c.set(x, y, "ground", 0.25 + n * 0.5);
      }
    }
  }
  // Hills among the woods: shaded bumps.
  for (const [hx, hy, r] of L.hills) {
    for (let y = hy - r; y <= hy + r; y++) {
      for (let x = hx - r * 1.6; x <= hx + r * 1.6; x++) {
        const dx = (x - hx) / (r * 1.6);
        const dy = (y - hy) / r;
        const d = dx * dx + dy * dy;
        if (d < 1) {
          const lit = 0.55 - dx * 0.3 - dy * 0.25;
          c.set(Math.round(x), Math.round(y), "field", lit * (1 - d * 0.4));
        }
      }
    }
  }
  // The river: a canal through the city, wider out in the woods.
  path(c, L.river.slice(0, 4), 2, "water", 0.3, 1);
  path(c, L.river.slice(3), 3, "water", 0.35, 2.5);
}

// ------------------------------------------------------------------ city

/** City blocks between the roads, denser and brighter towards Spawn Point. */
function sprawl(c: Canvas): void {
  for (let by = 4; by < MAP_H - 4; by += 11) {
    for (let bx = 3; bx < MAP_W; bx += 13) {
      const x0 = bx + Math.floor(hash(bx, by, 11) * 3);
      const y0 = by + Math.floor(hash(bx, by, 12) * 3);
      const w = 6 + Math.floor(hash(bx, by, 13) * 5);
      const h = 5 + Math.floor(hash(bx, by, 14) * 4);
      if (havenDepth(x0 + w, y0) > -3) continue;
      if (hash(bx, by, 18) < 0.12) continue; // an empty lot
      const ruined = hash(bx, by, 15) < 0.18;
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          if (c.get(x, y) !== "ground") continue;
          if (ruined && hash(x, y, 16) < 0.45) continue;
          // Roof: lit north-west edge, darker south-east.
          const edge = x === x0 || y === y0 ? 0.25 : 0;
          const shadow = x === x0 + w - 1 || y === y0 + h - 1 ? -0.2 : 0;
          c.set(x, y, "block", 0.4 + edge + shadow + hash(x, y, 17) * 0.1);
        }
      }
      // Lit windows and signs: more of them near Spawn Point.
      const near = Math.hypot(bx - L.spawn.x, by - L.spawn.y);
      const lights = near < 30 ? 5 : near < 70 ? 2 : 1;
      for (let k = 0; k < lights; k++) {
        if (hash(bx, by, 20 + k) > 0.7 && near > 30) continue;
        const lx = x0 + 1 + Math.floor(hash(bx, by, 30 + k) * (w - 2));
        const ly = y0 + 1 + Math.floor(hash(bx, by, 40 + k) * (h - 2));
        const neon = [0xff3fcf, 0x40e8ff, 0xffa040, 0xb060ff][
          Math.floor(hash(bx, by, 50 + k) * 4)
        ];
        c.glow(lx, ly, near < 30 ? neon : 0x8a6a40);
      }
    }
  }
}

/**
 * Side streets: narrow lanes branching off the main roads every so often,
 * square to the city grid, some turning a corner. Drawn before the blocks,
 * so the blocks sit between them. They stop at the Haven wall, the Noob
 * lands and the river.
 */
function sideStreets(c: Canvas): void {
  const blocked = (x: number, y: number) =>
    !c.inside(x, y) ||
    c.get(x, y) !== "ground" ||
    havenDepth(x, y) > -3 ||
    depthInside(NOOB_LANDS, x, y) > -3;
  let n = 0;
  L.roads.forEach((road, r) => {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i];
      const [bx, by] = road[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      const ux = (bx - ax) / len;
      const uy = (by - ay) / len;
      for (
        let d = 6 + hash(r, i, 100) * 8;
        d < len - 4;
        d += 11 + hash(r, d, 101) * 8
      ) {
        n++;
        const side = hash(r, n, 102) < 0.5 ? 1 : -1;
        // Square to the grid: whichever axis is closer to across the road.
        let dx = Math.abs(uy) > Math.abs(ux) ? side : 0;
        let dy = dx === 0 ? side : 0;
        let x = Math.round(ax + ux * d) + dx * 3;
        let y = Math.round(ay + uy * d) + dy * 3;
        const length = 10 + Math.floor(hash(r, n, 103) * 24);
        const turnAt = hash(r, n, 104) < 0.45 ? Math.floor(length / 2) : -1;
        for (let s = 0; s < length; s++) {
          if (s === turnAt) {
            const turn = hash(r, n, 105) < 0.5 ? 1 : -1;
            [dx, dy] = [dy * turn, dx * turn];
          }
          if (blocked(x, y)) break;
          // Two pixels wide, the far side a shade darker.
          c.set(x, y, "road", 0.32 + hash(x, y, 106) * 0.1);
          if (!blocked(x + dy, y + dx)) c.set(x + dy, y + dx, "road", 0.2);
          x += dx;
          y += dy;
        }
        if (hash(r, n, 107) < 0.35) c.glow(x - dx, y - dy, 0x8a6a40);
      }
    }
  });
}

function roads(c: Canvas): void {
  for (const road of L.roads) path(c, road, 1.6, "road", 0.35);
  // Street lights every few pixels along the roads, dim amber.
  L.roads.forEach((road, r) => {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i];
      const [bx, by] = road[i + 1];
      const n = Math.floor(Math.hypot(bx - ax, by - ay) / 7);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        if (hash(r, i * 10 + k, 90) < 0.3) continue; // broken ones
        c.glow(
          Math.round(ax + (bx - ax) * t),
          Math.round(ay + (by - ay) * t) - 2,
          0xc89048,
        );
      }
    }
  });
  // Dirt tracks into the Noob lands: narrow and dark.
  for (const track of L.tracks) path(c, track, 0.6, "field", 0.65);
}

/** Spawn Point: a tight knot of neon by the wall. */
function spawnPoint(c: Canvas): void {
  const { x: sx, y: sy } = L.spawn;
  for (let k = 0; k < 70; k++) {
    const a = hash(k, 1, 60) * Math.PI * 2;
    const r = Math.sqrt(hash(k, 2, 61)) * 11;
    const x = Math.round(sx + Math.cos(a) * r * 1.3);
    const y = Math.round(sy + Math.sin(a) * r);
    const colour = [0xff3fcf, 0x40e8ff, 0xff60a0, 0xffe070][k % 4];
    if (c.get(x, y) === "road") continue;
    c.glow(x, y, colour);
  }
  // Its main street, lit pink.
  for (let x = sx - 10; x <= sx + 10; x++) c.glow(x, sy, 0xc02890);
}

/** The scrapyard: a small lot of dim rust heaps and one burn barrel. */
function scrapyard(c: Canvas): void {
  const { x0, y0, x1, y1 } = L.scrapyard;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (c.get(x, y) === "road") continue;
      const heap = noise(x, y, 3, 70);
      if (heap > 0.5) c.set(x, y, "rust", 0.2 + (heap - 0.5) * 1.4);
      else c.set(x, y, "ground", 0.3);
    }
  }
  c.glow(x0 + 8, y1 - 4, 0xb06830);
}

/** Noob huts: small roofs with a warm lamp each. */
function noobHuts(c: Canvas): void {
  for (const [hx, hy] of L.huts) {
    c.rect(hx - 2, hy - 1, hx + 2, hy + 1, "hut", 0.6);
    c.rect(hx - 2, hy - 1, hx + 2, hy - 1, "hut", 0.9);
    c.glow(hx, hy + 1, 0xffc060);
  }
}

/** The Haven: the wall, its bright grid inside, and the gate. */
function haven(c: Canvas): void {
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const inside = havenDepth(x, y);
      if (inside < 0) continue;
      if (inside < L.wallThickness) {
        // The wall's top: lit on its outer face.
        const face = inside < 1.5 ? 0.95 : 0.6;
        c.set(x, y, "wall", face);
        continue;
      }
      // A tidy grid of towers on clean ground.
      const gx = (MAP_W - 1 - x) % 9;
      const gy = y % 9;
      const cell = Math.floor((MAP_W - 1 - x) / 9) * 31 + Math.floor(y / 9);
      if (gx < 2 || gy < 2) {
        c.set(x, y, "haven", 0.75);
      } else if (hash(cell, 0, 82) < 0.15) {
        // A park: neat lawns and a lamp.
        c.set(x, y, "park", 0.45 + noise(x, y, 2, 83) * 0.4);
        if (gx === 5 && gy === 5) c.glow(x, y, 0xfff0c0);
      } else {
        const lit = gx === 2 || gy === 2 ? 0.95 : 0.55;
        c.set(x, y, "tower", lit + hash(x, y, 80) * 0.1);
        if (hash(x, y, 81) < 0.08) c.glow(x, y, 0xe8f4ff);
      }
    }
  }
  // Guard lights along the wall top.
  for (let i = 0; i <= 20; i++) {
    const [x, y] = edgePointInside(i / 20, 1);
    c.glow(Math.round(x), Math.round(y), 0xfff4d0);
  }
  // The gate: a lit gap in the wall.
  const { x: gx, y: gy } = L.gate;
  for (let y = gy - 5; y <= gy + 5; y++) {
    for (let x = gx - 5; x <= gx + 5; x++) {
      const inside = havenDepth(x, y);
      if (Math.hypot(x - gx, y - gy) > 3.5) continue;
      if (inside < 0 || inside >= L.wallThickness) continue;
      const rim = Math.hypot(x - gx, y - gy) > 2.5;
      c.glow(x, y, rim ? 0xa8c8ff : 0xe0f0ff);
    }
  }
  c.glow(gx - 5, gy - 1, 0x40ff80);
  c.glow(gx - 1, gy + 5, 0x40ff80);
}

/** A point just inside the Haven wall's outer face. */
function edgePointInside(t: number, depth: number): [number, number] {
  return edgePoint(HAVEN, t, -depth);
}

/** The whole map as RGB pixels (MAP_W x MAP_H, 3 bytes each). */
export function renderMap(): Uint8Array {
  const c = new Canvas();
  groundAndNature(c);
  sideStreets(c);
  sprawl(c);
  roads(c);
  scrapyard(c);
  noobHuts(c);
  spawnPoint(c);
  haven(c);

  const out = new Uint8Array(MAP_W * MAP_H * 3);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const i = y * MAP_W + x;
      let col: Rgb;
      if (c.emit[i] >= 0) {
        col = rgb(c.emit[i]);
      } else {
        const ramp = RAMPS[c.mat[i]];
        // The Noob lands are darker: no street light out there.
        const deep = depthInside(NOOB_LANDS, x, y);
        const west = deep > -10 ? -0.12 * Math.min(1, (deep + 10) / 40) : 0;
        // Neon spill around Spawn Point, white haze along the wall.
        const ds = Math.hypot((x - L.spawn.x) / 26, (y - L.spawn.y) / 20);
        const spill = ds < 1 ? (1 - ds) * 0.25 : 0;
        const dw = havenDepth(x, y);
        const haze = dw < 0 && dw > -10 ? (1 + dw / 10) * 0.2 : 0;
        const s = c.shade[i] + west + spill + haze;
        col = rgb(ramp[ditherLevel(s, ramp.length, x, y)]);
        if (spill > 0 && bayerThreshold(x + 2, y + 1) < spill * 1.6) {
          col = [
            Math.min(255, col[0] + 34),
            col[1],
            Math.min(255, col[2] + 26),
          ];
        }
      }
      out.set(col, i * 3);
    }
  }
  return out;
}
