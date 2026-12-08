/**
 * Generator for the Haven gate's background: an outdoor night scene four
 * screens across, drawn as pixel art at the game's 4-unit pixel size
 * (1024 x 192 art pixels for a 4096 x 768 stage). It was the first
 * version of the scene and the reference for the repaint.
 *
 * Left to right:
 * - The official gate: the road out with a signpost, an armoured truck
 *   queuing, two floodlit pylons under a lintel lettered THE HAVEN, a
 *   huge slatted vehicle gate with a boom, a turnstile cage and the
 *   intake booth. Clean, pale, clinical and brightly lit.
 * - The wall: a long, dim stretch of panelled wall under the Haven's glow,
 *   with opt-in posters, cameras, a searchlight, a dead streetlight, a
 *   puddle and litter. The panels get older and dirtier as you go.
 * - The real gate: old stained concrete under barbed wire, a fire in a
 *   drum, tank traps, a rusty riveted door behind a striped boom, a
 *   corrugated sentry hut with a lit window (a samovar inside) and a
 *   sodium floodlight. Warm, shabby, off the books.
 *
 * Painted the same way as the bar (tools/bar/barArt.ts): every surface
 * has a material ramp, a shade per pixel plus white light becomes a ramp
 * colour with ordered dithering, coloured light tints a dithered share of
 * pixels, and lit things (windows, lamps, fire, signs) are emissive.
 *
 * Deterministic, no runtime dependencies, so it can run and be tested in
 * Node.
 */
import { bayerThreshold, ditherLevel } from "../../src/sprites/dither.ts";
import { pixelTextCells, pixelTextWidth } from "../../src/sprites/pixelFont.ts";
// The code-drawn scene's own layout. (The game now uses a repainted version,
// tools/havenGate/dither_generated.py, whose positions live in
// src/stages/havenGateLayout.ts.)
export const CODE_W = 1024;
export const CODE_H = 192;
/** First art row of the ground (the wall meets it just above). */
export const CODE_FLOOR_Y = 142;

export const CODE_LAYOUT = {
  /** The road back to the map, off the left edge, with its signpost. */
  roadOut: { x0: 0, y0: 104, x1: 21, y1: 191 },
  /** An armoured truck queuing for the vehicle gate. */
  truck: { x0: 26, y0: 94, x1: 88, y1: 141 },
  /** The lintel over the gate, lettered THE HAVEN. */
  havenSign: { x0: 92, y0: 6, x1: 238, y1: 33 },
  vehicleGate: { x0: 116, y0: 36, x1: 214, y1: 141 },
  turnstiles: { x0: 242, y0: 98, x1: 279, y1: 141 },
  booth: { x0: 284, y0: 78, x1: 321, y1: 141 },
  /** The Haven's tallest towers, glowing over the wall. */
  towers: { x0: 560, y0: 4, x1: 720, y1: 38 },
  posterLeft: { x0: 348, y0: 66, x1: 383, y1: 112 },
  searchlight: { x0: 520, y0: 4, x1: 536, y1: 50 },
  posterRight: { x0: 600, y0: 66, x1: 635, y1: 112 },
  /** A dead streetlight: its post, and the lamp arm reaching left. */
  streetlight: { x0: 686, y0: 64, x1: 701, y1: 141 },
  /** A tipped-over bin and its spilled rubbish. */
  bin: { x0: 776, y0: 133, x1: 798, y1: 141 },
  /** The suitcase of the woman waiting by the wall, on the ground. */
  suitcase: { x0: 364, y0: 151, x1: 376, y1: 161 },
  graffiti: { x0: 712, y0: 117, x1: 758, y1: 134 },
  puddle: { x0: 640, y0: 160, x1: 688, y1: 170 },
  fireDrum: { x0: 824, y0: 122, x1: 838, y1: 141 },
  tankTraps: { x0: 848, y0: 120, x1: 872, y1: 141 },
  sideDoor: { x0: 888, y0: 74, x1: 923, y1: 141 },
  /** The red-and-white boom in front of the side door, and its post. */
  boom: { x0: 876, y0: 112, x1: 948, y1: 141 },
  hut: { x0: 952, y0: 84, x1: 1000, y1: 141 },
  floodlight: { x0: 1008, y0: 30, x1: 1018, y1: 141 },
};

const W = CODE_W;
const H = CODE_H;
const L = CODE_LAYOUT;
const FLOOR = CODE_FLOOR_Y;
/** Where the old wall (and the real gate's side) begins. */
const OLD_WALL_X = 816;

type Rgb = [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** Material ramps, darkest first. */
const RAMPS = {
  dark: [0x040308, 0x0a0810, 0x12101c, 0x1c1828],
  sky: [0x04030a, 0x080816, 0x0e1024, 0x161c36, 0x22304c],
  tower: [0x101826, 0x1c2a3c, 0x2c4056, 0x445e78, 0x6a8aa4],
  clean: [0x14161e, 0x22262f, 0x343a46, 0x4c5462, 0x6c7686, 0x96a2b2],
  old: [0x100e0c, 0x1c1916, 0x2a2620, 0x3a352c, 0x4e473a],
  metal: [0x0e1018, 0x1e222e, 0x343a4a, 0x56607a, 0x8a96b0],
  rust: [0x160806, 0x2e120a, 0x4c200e, 0x703414, 0x96501e],
  drab: [0x0c100a, 0x161e10, 0x223018, 0x324422, 0x465a2e],
  asphalt: [0x07070b, 0x0f0f16, 0x181822, 0x23232e, 0x31313e],
  dirt: [0x0c0907, 0x18120d, 0x251c14, 0x35281c, 0x4a3826],
  hazard: [0x1e1606, 0x48360c, 0x7a5c14, 0xb48a1e, 0xe8bc34],
  red: [0x1a0406, 0x3a080c, 0x621014, 0x901c1e, 0xbc342c],
  paint: [0x262630, 0x484852, 0x74747e, 0xaeaeb6],
  truck: [0x0a0e14, 0x141c28, 0x22303e, 0x344658, 0x4c6278],
  poster: [0x041a1e, 0x0a3036, 0x124e56, 0x22767c, 0x48a8aa],
} as const;
type Material = keyof typeof RAMPS;
const MATERIALS = Object.keys(RAMPS) as Material[];

interface Light {
  x: number;
  y: number;
  rx: number;
  ry: number;
  strength: number;
  /** Coloured light tints; white light (undefined) brightens. */
  color?: number;
}

/** Deterministic hash noise in [0, 1). */
function hash(x: number, y: number, seed = 0): number {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type Shade = number | ((x: number, y: number) => number);

class Canvas {
  readonly mat = new Uint8Array(W * H);
  readonly shade = new Float32Array(W * H);
  /** Emissive colour per pixel, or -1. */
  readonly emit = new Int32Array(W * H).fill(-1);
  readonly lights: Light[] = [];

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < W && y < H;
  }

  set(x: number, y: number, material: Material, shade: number): void {
    if (!this.inside(x, y)) return;
    const i = y * W + x;
    this.mat[i] = MATERIALS.indexOf(material);
    this.shade[i] = shade;
    this.emit[i] = -1;
  }

  glow(x: number, y: number, color: number): void {
    if (!this.inside(x, y)) return;
    this.emit[y * W + x] = color;
  }

  rect(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    material: Material,
    shade: Shade,
  ): void {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        this.set(
          x,
          y,
          material,
          typeof shade === "number" ? shade : shade(x, y),
        );
      }
    }
  }

  glowRect(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
  ): void {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) this.glow(x, y, color);
  }

  /** A thick straight line. */
  line(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    material: Material,
    shade: number,
    thick = 1,
  ): void {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      for (let t = 0; t < thick; t++) this.set(x + t, y, material, shade);
    }
  }

  disc(
    cx: number,
    cy: number,
    r: number,
    material: Material,
    shade: Shade,
  ): void {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.5) {
          this.set(
            x,
            y,
            material,
            typeof shade === "number" ? shade : shade(x, y),
          );
        }
      }
    }
  }

  light(light: Light): void {
    this.lights.push(light);
  }

  isEmissive(x: number, y: number): boolean {
    return this.inside(x, y) && this.emit[y * W + x] >= 0;
  }
}

/** Paint text in the 3x5 pixel font, each cell scale x scale. */
function text(
  str: string,
  x: number,
  y: number,
  scale: number,
  paint: (x: number, y: number) => void,
): void {
  for (const [cx, cy] of pixelTextCells(str)) {
    for (let sy = 0; sy < scale; sy++) {
      for (let sx = 0; sx < scale; sx++)
        paint(x + cx * scale + sx, y + cy * scale + sy);
    }
  }
}

const centredX = (str: string, mid: number, scale = 1): number =>
  Math.round(mid - (pixelTextWidth(str) * scale) / 2);

/** The wall's top row (its cap) at a column. */
const wallTop = (x: number): number => (x < OLD_WALL_X ? 40 : 50);

/** Is this column of wall the old, stained concrete? */
const isOldWall = (x: number): boolean => x >= OLD_WALL_X;

// ---------------------------------------------------------------- sky

function sky(c: Canvas): void {
  for (let y = 0; y < 60; y++) {
    for (let x = 0; x < W; x++) {
      // Darkest at the top, lifting towards the Haven's glow behind the wall.
      const glowAbove = Math.max(0, 1 - Math.abs(x - 330) / 520);
      c.set(x, y, "sky", 0.12 + (y / 60) * (0.35 + glowAbove * 0.3));
      if (y < 30 && hash(x, y, 2) < 0.004) c.glow(x, y, 0x8a90a8);
    }
  }
}

/** Slim towers inside the Haven, lit like a hospital at night. */
function towers(c: Canvas): void {
  const list = [
    { x: 36, w: 10, top: 22 },
    { x: 70, w: 14, top: 12 },
    { x: 250, w: 12, top: 16 },
    { x: 268, w: 8, top: 26 },
    { x: 338, w: 16, top: 6 },
    { x: 362, w: 10, top: 18 },
    { x: 392, w: 22, top: 10 },
    { x: 470, w: 12, top: 14 },
    { x: 486, w: 18, top: 4 },
    { x: 516, w: 10, top: 20 },
    { x: 548, w: 14, top: 24 },
    { x: 584, w: 14, top: 12 },
    { x: 622, w: 10, top: 22 },
    { x: 660, w: 20, top: 8 },
    { x: 722, w: 12, top: 18 },
    { x: 770, w: 16, top: 26 },
    { x: 866, w: 10, top: 30 },
    { x: 896, w: 16, top: 22 },
    { x: 976, w: 12, top: 32 },
  ];
  for (const t of list) {
    for (let y = t.top; y < 52; y++) {
      // Rounded crowns.
      const inset = y - t.top < 3 ? 3 - (y - t.top) : 0;
      for (let x = t.x + inset; x < t.x + t.w - inset; x++) {
        const lit = 0.55 - ((x - t.x) / t.w) * 0.35; // lit from the left
        c.set(x, y, "tower", lit + (y - t.top) * 0.004);
        // Rows of windows, some lit.
        if ((y - t.top) % 3 === 2 && (x - t.x) % 3 === 1 && y - t.top > 3) {
          const h = hash(x, y, t.x);
          if (h < 0.55) c.glow(x, y, h < 0.15 ? 0xf0fcff : 0x9ad8e8);
        }
      }
    }
    // An aircraft light on top.
    c.glow(t.x + (t.w >> 1), t.top - 1, 0xe04040);
  }
}

/** The searchlight's beam, sweeping up and left. */
function searchBeam(c: Canvas): void {
  const ox = (L.searchlight.x0 + L.searchlight.x1) >> 1;
  const oy = 6;
  for (let y = 0; y < oy; y++) {
    for (let x = 300; x < ox; x++) {
      // A widening cone along a line rising to the left.
      const along = ox - x;
      const mid = oy - along * 0.18;
      const half = 1 + along * 0.05;
      const d = Math.abs(y - mid) / half;
      if (d > 1) continue;
      const k = (1 - d) * (1 - along / 150);
      if (k > 0 && bayerThreshold(x, y) < k) c.glow(x, y, 0x5a6e88);
    }
  }
  for (let x = 300; x < ox; x++) {
    const along = ox - x;
    const mid = Math.round(oy - along * 0.18);
    const half = 1 + along * 0.05;
    for (
      let y = Math.max(0, Math.round(mid - half));
      y <= mid + half && y < 40;
      y++
    ) {
      if (c.isEmissive(x, y)) continue;
      const d = Math.abs(y - mid) / half;
      const k = (1 - d) * (1 - along / 150) * 0.9;
      if (k > 0 && bayerThreshold(x, y) < k) c.glow(x, y, 0x5a6e88);
    }
  }
}

// ---------------------------------------------------------------- wall

function wall(c: Canvas): void {
  for (let x = 0; x < W; x++) {
    const top = wallTop(x);
    for (let y = top; y < FLOOR; y++) {
      const old = isOldWall(x);
      if (y <= top + 2) {
        // The cap, lit from behind by the Haven.
        c.set(x, y, old ? "old" : "clean", y === top ? 0.62 : 0.4);
        continue;
      }
      if (y >= FLOOR - 2) {
        c.set(x, y, "dark", 0.3);
        continue;
      }
      if (!old) {
        // Clean prefab panels, 24 wide, with seams and grime low down.
        const seamX = x % 24 === 0;
        const seamY = (y - top) % 34 === 0;
        const grime = y > 110 && hash(x, 0, 5) < 0.3 ? -0.08 : 0;
        const tone = (hash((x / 24) | 0, ((y - top) / 34) | 0, 6) - 0.5) * 0.06;
        c.set(
          x,
          y,
          "clean",
          seamX || seamY ? 0.18 : 0.36 + tone + grime - (y - top) * 0.0015,
        );
      } else {
        // Old stained concrete slabs with drips.
        const slab = hash(x >> 4, ((y - top) / 22) | 0, 7);
        const joint = x % 16 === 0 || (y - top) % 22 === 0;
        const dripLen = hash(x, 0, 8) < 0.18 ? hash(x, 1, 8) * 60 : 0;
        const drip = y - top < dripLen ? -0.12 : 0;
        const pit = hash(x, y, 9) < 0.05 ? -0.08 : 0;
        c.set(
          x,
          y,
          "old",
          joint ? 0.2 : 0.4 + (slab - 0.5) * 0.14 + drip + pit,
        );
      }
    }
  }
  // A buttress where the new wall was built onto the old one.
  c.rect(
    OLD_WALL_X - 6,
    36,
    OLD_WALL_X + 1,
    FLOOR - 3,
    "clean",
    (x, y) =>
      (x === OLD_WALL_X - 6 ? 0.5 : 0.3) -
      y * 0.001 +
      (hash(x, y, 40) < 0.08 ? -0.1 : 0),
  );
  c.rect(OLD_WALL_X - 7, 34, OLD_WALL_X + 2, 36, "clean", 0.62);
  // Cracks in the old concrete.
  const cracks = [
    [830, 60, 836, 72, 834, 90],
    [946, 54, 940, 66, 944, 80],
    [856, 96, 864, 104, 862, 116],
    [1000, 60, 1006, 70, 1002, 82],
  ];
  for (const [ax, ay, bx, by, cx, cy] of cracks) {
    c.line(ax, ay, bx, by, "old", 0.06);
    c.line(bx, by, cx, cy, "old", 0.06);
  }
}

function barbedWire(c: Canvas): void {
  for (let x = OLD_WALL_X + 4; x < W; x += 7) {
    for (let a = 0; a < 24; a++) {
      const t = (a / 24) * Math.PI * 2;
      const px = Math.round(x + Math.cos(t) * 4);
      const py = Math.round(45 + Math.sin(t) * 4);
      c.set(px, py, "metal", a < 12 ? 0.5 : 0.25);
    }
    // Barbs.
    c.set(x + 2, 40, "metal", 0.6);
    c.set(x - 3, 49, "metal", 0.6);
  }
  // Posts holding it.
  for (let x = OLD_WALL_X + 10; x < W; x += 42)
    c.rect(x, 38, x, 50, "metal", 0.3);
}

// ---------------------------------------------------------------- ground

function ground(c: Canvas): void {
  const rows = [FLOOR, 144, 147, 151, 156, 162, 169, 177, 186, H];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r];
    const y1 = rows[r + 1] - 1;
    const length = 30 + r * 12;
    const offset = Math.floor(hash(r, 3) * length);
    for (let y = y0; y <= y1; y++) {
      for (let x = 0; x < W; x++) {
        const dirt = x > 856 || (x > 816 && hash(x, y, 11) < (x - 816) / 40);
        const grain = (hash(x, y, 12) - 0.5) * 0.12;
        if (dirt) {
          const stone = hash(x, y, 13) < 0.06 ? 0.15 : 0;
          c.set(x, y, "dirt", 0.3 + grain + stone + r * 0.012);
        } else {
          const joint = y === y1 || (x + offset) % length === 0;
          const crack = hash(x >> 1, y, 14) < 0.015 ? -0.15 : 0;
          c.set(
            x,
            y,
            "asphalt",
            joint ? 0.12 : 0.32 + grain + crack + r * 0.012,
          );
        }
      }
    }
  }
}

/** Painted lane lines and a stop line in front of the vehicle gate. */
function laneMarkings(c: Canvas): void {
  const g = L.vehicleGate;
  for (let y = FLOOR; y < H; y++) {
    const spread = (y - FLOOR) * 0.25;
    for (const x of [g.x0 + 2 - spread, g.x1 - 3 + spread]) {
      const px = Math.round(x);
      if (hash(px, y, 15) > 0.15) {
        c.set(px, y, "hazard", 0.55);
        c.set(px + 1, y, "hazard", 0.5);
      }
    }
  }
  for (let x = g.x0 + 4; x < g.x1 - 4; x++) {
    if (hash(x, 0, 16) > 0.12) c.set(x, 148, "paint", 0.6);
  }
  // Tyre marks.
  for (let y = 150; y < H; y++) {
    for (const x of [140, 152, 178, 190]) {
      if (hash(x, y, 17) < 0.6) c.set(x + ((y - 150) >> 3), y, "asphalt", 0.08);
    }
  }
  // WAIT HERE, stencilled by the turnstiles.
  const t = L.turnstiles;
  text(
    "WAIT HERE",
    centredX("WAIT HERE", (t.x0 + L.booth.x1) / 2),
    152,
    1,
    (x, y) => {
      if (hash(x, y, 18) > 0.2) c.set(x, y, "hazard", 0.5);
    },
  );
}

// ---------------------------------------------------------------- the official gate

function roadSign(c: Canvas): void {
  c.rect(11, 106, 12, FLOOR - 1, "metal", 0.4);
  c.rect(1, 104, 21, 112, "drab", 0.42);
  c.rect(1, 104, 21, 104, "drab", 0.6);
  // An arrow pointing off the left edge, and WILDS.
  for (let i = 0; i < 3; i++)
    c.rect(3 + i, 108 - i, 3 + i, 108 + i, "paint", 0.75);
  text("WILDS", 7, 106, 1, (x, y) => c.set(x, y, "paint", 0.75));
}

function truck(c: Canvas): void {
  const t = L.truck;
  // Cargo box.
  c.rect(t.x0, t.y0, 68, 130, "truck", (x, y) => {
    const rib = (x - t.x0) % 8 === 0 ? -0.1 : 0;
    return 0.4 + rib - (y - t.y0) * 0.002;
  });
  c.rect(t.x0, t.y0, 68, t.y0, "truck", 0.65);
  text("SUPPLY", centredX("SUPPLY", 47), 104, 1, (x, y) =>
    c.set(x, y, "paint", 0.6),
  );
  text("LICENSED", centredX("LICENSED", 47), 112, 1, (x, y) =>
    c.set(x, y, "paint", 0.45),
  );
  // Cab, nose to the gate.
  c.rect(69, 104, t.x1, 132, "truck", (x) => 0.48 - (x - 69) * 0.006);
  c.rect(69, 104, 84, 104, "truck", 0.7);
  c.rect(84, 104, t.x1, 108, "truck", 0.3);
  // Armoured window slit, lit from the dash.
  c.glowRect(74, 108, 84, 111, 0x6aa0b0);
  c.glowRect(74, 110, 84, 111, 0x3a6878);
  // Headlight and chassis.
  c.glowRect(t.x1 - 1, 122, t.x1, 125, 0xfff0c0);
  c.rect(t.x0, 131, t.x1, 133, "dark", 0.2);
  for (const wx of [36, 56, 79]) {
    c.disc(wx, 135, 6, "dark", 0.15);
    c.disc(wx, 135, 3, "metal", 0.35);
    c.set(wx, 135, "metal", 0.6);
  }
}

function pylon(c: Canvas, x0: number, x1: number): void {
  c.rect(x0, 6, x1, FLOOR - 1, "clean", (x, y) => {
    const edge = x === x0 ? 0.2 : x === x1 ? -0.15 : 0;
    const seam = (x - x0) % 11 === 0 && x !== x0 ? -0.15 : 0;
    return 0.48 + edge + seam - y * 0.0015;
  });
  // Black-and-yellow stripes round the foot.
  for (let y = FLOOR - 12; y < FLOOR; y++) {
    for (let x = x0; x <= x1; x++) {
      c.set(
        x,
        y,
        (x + y) % 8 < 4 ? "hazard" : "dark",
        (x + y) % 8 < 4 ? 0.55 : 0.2,
      );
    }
  }
  // A warning plate.
  const mid = (x0 + x1) >> 1;
  c.rect(x0 + 2, 70, x1 - 2, 86, "paint", 0.7);
  text("NO", centredX("NO", mid), 72, 1, (x, y) => c.set(x, y, "red", 0.7));
  text("ENTRY", centredX("ENTRY", mid), 79, 1, (x, y) =>
    c.set(x, y, "red", 0.7),
  );
  // A camera on a bracket.
  c.rect(x1 - 4, 46, x1 + 2, 50, "metal", 0.45);
  c.glow(x1 + 2, 48, 0xff3030);
}

function floodlights(c: Canvas, x0: number, x1: number): void {
  c.rect(x0 + 2, 0, x1 - 2, 3, "metal", 0.4);
  for (let x = x0 + 3; x <= x1 - 3; x += 5)
    c.glowRect(x, 2, x + 2, 4, 0xf4fbff);
}

function havenSign(c: Canvas): void {
  const s = L.havenSign;
  c.rect(s.x0, s.y0, s.x1, s.y1, "clean", (x, y) =>
    y === s.y0 ? 0.7 : 0.5 - (y - s.y0) * 0.005,
  );
  c.rect(s.x0 + 26, s.y0 + 3, s.x1 - 26, s.y1 - 3, "dark", 0.15);
  const mid = (s.x0 + s.x1) / 2;
  text("THE HAVEN", centredX("THE HAVEN", mid, 2), s.y0 + 5, 2, (x, y) =>
    c.glow(x, y, 0xe8fcff),
  );
  text(
    "OPT IN. STAY SAFE.",
    centredX("OPT IN. STAY SAFE.", mid),
    s.y0 + 18,
    1,
    (x, y) => c.glow(x, y, 0x6ad8d8),
  );
  floodlights(c, s.x0, s.x0 + 22);
  floodlights(c, s.x1 - 22, s.x1);
}

function vehicleGate(c: Canvas): void {
  const g = L.vehicleGate;
  c.rect(g.x0, g.y0, g.x1, g.y1, "metal", (x, y) => {
    const slat = (y - g.y0) % 7;
    const rail = (x - g.x0) % 20 === 0 ? -0.15 : 0;
    return (slat === 0 ? 0.55 : slat === 6 ? 0.12 : 0.32) + rail;
  });
  // The seam where the two halves meet, and hazard stripes along the bottom.
  c.rect(165, g.y0, 166, g.y1, "dark", 0.15);
  for (let y = g.y1 - 7; y <= g.y1; y++) {
    for (let x = g.x0; x <= g.x1; x++) {
      c.set(
        x,
        y,
        (x - y) % 10 < 5 ? "hazard" : "dark",
        (x - y) % 10 < 5 ? 0.6 : 0.2,
      );
    }
  }
  // A red light: nothing's moving.
  c.rect(209, 88, 213, 100, "dark", 0.2);
  c.glowRect(210, 89, 212, 91, 0xff3030);
  c.glowRect(210, 96, 212, 98, 0x1a3a1a);
  // The boom across the lane.
  c.rect(g.x1 - 6, 116, g.x1 - 2, FLOOR - 1, "hazard", 0.5);
  for (let x = g.x0 + 6; x < g.x1 - 6; x++) {
    const stripe = ((x - g.x0) >> 3) % 2 === 0;
    c.set(x, 117, stripe ? "hazard" : "dark", stripe ? 0.7 : 0.25);
    c.set(x, 118, stripe ? "hazard" : "dark", stripe ? 0.5 : 0.15);
  }
}

function turnstiles(c: Canvas): void {
  const t = L.turnstiles;
  // A dark, harshly lit passage into the wall behind them.
  c.rect(
    t.x0 + 2,
    t.y0 - 6,
    t.x1 - 2,
    FLOOR - 3,
    "dark",
    (x, y) => 0.1 + (y - t.y0) * 0.004,
  );
  c.glowRect(t.x0 + 4, t.y0 - 4, t.x1 - 4, t.y0 - 3, 0xd8f0ff);
  // Cage frame.
  c.rect(t.x0, t.y0 - 8, t.x1, t.y0 - 6, "metal", 0.6);
  for (let x = t.x0; x <= t.x1; x += 3)
    c.rect(x, t.y0 - 5, x, FLOOR - 1, "metal", x % 2 ? 0.45 : 0.35);
  // Three turnstiles, each with a light.
  for (let i = 0; i < 3; i++) {
    const x = t.x0 + 6 + i * 12;
    c.rect(x, 120, x + 3, FLOOR - 1, "metal", 0.55);
    c.rect(x - 4, 124, x + 7, 125, "metal", 0.7);
    c.glowRect(x + 1, 118, x + 2, 119, i === 1 ? 0x40ff80 : 0xff3030);
  }
}

function booth(c: Canvas): void {
  const b = L.booth;
  c.rect(b.x0, b.y0 + 2, b.x1, FLOOR - 1, "clean", (x, y) => {
    const panel = (x - b.x0) % 12 === 0 ? -0.12 : 0;
    return 0.46 + panel - (y - b.y0) * 0.002;
  });
  // Roof overhang.
  c.rect(b.x0 - 2, b.y0, b.x1 + 2, b.y0 + 2, "clean", 0.7);
  // INTAKE.
  c.rect(b.x0 + 6, b.y0 + 5, b.x1 - 6, b.y0 + 11, "dark", 0.15);
  text("INTAKE", centredX("INTAKE", (b.x0 + b.x1) / 2), b.y0 + 6, 1, (x, y) =>
    c.glow(x, y, 0x6ad8d8),
  );
  // A big, bright window with a slot below it.
  for (let y = b.y0 + 15; y <= b.y0 + 34; y++) {
    for (let x = b.x0 + 4; x <= b.x1 - 4; x++) {
      const v = (y - b.y0 - 15) / 19;
      c.glow(
        x,
        y,
        v < 0.5 ? 0xe8f4f4 : bayerThreshold(x, y) < 0.5 ? 0xc8dcdc : 0xe8f4f4,
      );
    }
  }
  c.rect(b.x0 + 2, b.y0 + 35, b.x1 - 2, b.y0 + 36, "metal", 0.7);
  c.rect(
    ((b.x0 + b.x1) >> 1) - 5,
    b.y0 + 33,
    ((b.x0 + b.x1) >> 1) + 5,
    b.y0 + 34,
    "dark",
    0.1,
  );
  // A Haven pennant on a pole on the roof.
  c.rect(b.x1 - 4, b.y0 - 14, b.x1 - 4, b.y0, "metal", 0.6);
  for (let i = 0; i < 6; i++)
    c.rect(
      b.x1 - 3,
      b.y0 - 14 + i,
      b.x1 - 3 + (6 - i),
      b.y0 - 14 + i,
      "poster",
      0.55,
    );
}

// ---------------------------------------------------------------- the wall walk

function wallCamera(c: Canvas, x: number): void {
  const y = wallTop(x) + 3;
  c.rect(x, y, x + 1, y + 3, "metal", 0.4);
  c.rect(x - 4, y + 3, x + 2, y + 6, "metal", 0.5);
  c.glow(x - 4, y + 4, 0xff3030);
}

function poster(
  c: Canvas,
  r: (typeof L)["posterLeft"],
  top: string,
  bottom: string,
  face: boolean,
): void {
  c.rect(r.x0, r.y0, r.x1, r.y1, "poster", (x, y) => {
    const border = x === r.x0 || x === r.x1 || y === r.y0 || y === r.y1;
    const peel = hash(x, y, 20) < 0.04 ? -0.25 : 0;
    return border ? 0.75 : 0.45 + peel - (y - r.y0) * 0.004;
  });
  const mid = (r.x0 + r.x1) >> 1;
  if (face) {
    // A calm, smiling face.
    c.disc(mid, r.y0 + 15, 9, "paint", 0.75);
    c.set(mid - 3, r.y0 + 13, "poster", 0.2);
    c.set(mid + 3, r.y0 + 13, "poster", 0.2);
    for (let x = mid - 3; x <= mid + 3; x++)
      c.set(x, r.y0 + 18 + (Math.abs(x - mid) < 2 ? 1 : 0), "poster", 0.2);
  } else {
    // A wall with a gate, and a sun rising behind it.
    c.disc(mid, r.y0 + 20, 9, "hazard", 0.6);
    c.rect(r.x0 + 3, r.y0 + 20, r.x1 - 3, r.y0 + 28, "paint", 0.7);
    c.rect(mid - 3, r.y0 + 22, mid + 3, r.y0 + 28, "poster", 0.25);
  }
  text(top, centredX(top, mid), r.y1 - 15, 1, (x, y) =>
    c.set(x, y, "paint", 0.8),
  );
  text(bottom, centredX(bottom, mid), r.y1 - 8, 1, (x, y) =>
    c.set(x, y, "paint", 0.8),
  );
  // A rip across one corner.
  for (let i = 0; i < 6; i++)
    c.rect(r.x1 - 6 + i, r.y1 - i, r.x1, r.y1 - i, "clean", 0.3);
}

function searchlight(c: Canvas): void {
  const s = L.searchlight;
  // A lattice mast rising from behind the wall.
  for (let y = s.y0 + 6; y < wallTop(s.x0); y++) {
    c.set(s.x0 + 5, y, "metal", 0.35);
    c.set(s.x0 + 10, y, "metal", 0.35);
    if (y % 6 === 0) c.rect(s.x0 + 5, y, s.x0 + 10, y, "metal", 0.3);
    else c.set(s.x0 + 5 + ((y % 6) as number), y, "metal", 0.25);
  }
  // The lamp housing, aimed up and left.
  c.rect(s.x0 + 2, s.y0 + 3, s.x1 - 2, s.y0 + 8, "metal", 0.45);
  c.glowRect(s.x0 + 2, s.y0 + 2, s.x0 + 6, s.y0 + 6, 0xf4fbff);
}

function deadStreetlight(c: Canvas, x: number): void {
  c.rect(x, 64, x, FLOOR - 1, "metal", 0.6);
  c.rect(x + 1, 64, x + 1, FLOOR - 1, "dark", 0.1);
  c.rect(x - 10, 64, x + 1, 65, "metal", 0.6);
  c.rect(x - 14, 64, x - 8, 67, "metal", 0.5);
  c.rect(x - 13, 68, x - 9, 68, "dark", 0.2); // the broken lamp
  c.rect(x - 1, FLOOR - 6, x + 2, FLOOR - 1, "metal", 0.2);
}

function graffiti(c: Canvas): void {
  // OPT OUT, sprayed in a hurry and half scrubbed off.
  text("OPT OUT", L.graffiti.x0 + 1, L.graffiti.y0 + 1, 2, (x, y) => {
    if (hash(x, y, 22) > 0.3)
      c.set(x, y, "red", 0.55 + (hash(x, y, 23) - 0.5) * 0.2);
  });
  for (let y = 128; y < 134; y++)
    if (hash(y, 0, 24) < 0.7)
      c.set(L.graffiti.x0 + 7 + (y & 1), y, "red", 0.45);
}

function puddle(c: Canvas): void {
  const p = L.puddle;
  const cx = (p.x0 + p.x1) / 2;
  const cy = (p.y0 + p.y1) / 2;
  const rx = (p.x1 - p.x0) / 2;
  const ry = (p.y1 - p.y0) / 2;
  for (let y = p.y0; y <= p.y1; y++) {
    for (let x = p.x0; x <= p.x1; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d > 1 - hash(x, y, 25) * 0.15) continue;
      // Reflects the Haven's glow and the searchlight.
      const streak = Math.abs(x - p.x0 - 18) < 2 || Math.abs(x - p.x0 - 38) < 1;
      c.glow(
        x,
        y,
        streak ? 0x7aa8c0 : bayerThreshold(x, y) < 0.3 ? 0x24384c : 0x142030,
      );
    }
  }
}

/** A battered suitcase, strapped shut, with a bundle on top. */
function suitcase(c: Canvas): void {
  const s = L.suitcase;
  c.rect(
    s.x0,
    s.y0 + 3,
    s.x1,
    s.y1,
    "rust",
    (x, y) =>
      (y === s.y0 + 3 ? 0.7 : 0.45) +
      (x === s.x0 ? 0.1 : x === s.x1 ? -0.15 : 0),
  );
  for (const x of [s.x0 + 3, s.x1 - 3])
    c.rect(x, s.y0 + 3, x, s.y1, "dark", 0.25);
  c.rect(s.x0 + 5, s.y0 + 1, s.x1 - 5, s.y0 + 2, "dark", 0.3); // handle
  c.rect(s.x0 + 1, s.y0 - 1, s.x0 + 6, s.y0 + 2, "poster", 0.4); // the bundle
  c.rect(s.x0, s.y1 + 1, s.x1 + 1, s.y1 + 1, "asphalt", 0.05); // shadow
}

function litter(c: Canvas): void {
  // Leaflets and wrappers along the wall.
  for (let i = 0; i < 40; i++) {
    const x = 20 + Math.floor(hash(i, 0, 26) * 996);
    const y = FLOOR + 1 + Math.floor(hash(i, 1, 26) * 46);
    if (
      x > L.puddle.x0 - 4 &&
      x < L.puddle.x1 + 4 &&
      y > L.puddle.y0 - 2 &&
      y < L.puddle.y1 + 2
    )
      continue;
    const teal = hash(i, 2, 26) < 0.5;
    c.rect(
      x,
      y,
      x + 2,
      y + (hash(i, 3, 26) < 0.5 ? 0 : 1),
      teal ? "poster" : "paint",
      teal ? 0.6 : 0.5,
    );
  }
  // A tipped-over bin.
  const b = L.bin;
  c.rect(
    b.x0 + 2,
    b.y0 + 1,
    b.x0 + 14,
    FLOOR - 1,
    "metal",
    (x) => 0.3 + ((x - b.x0) % 4 === 2 ? -0.1 : 0),
  );
  c.rect(b.x0, b.y0, b.x0 + 1, FLOOR - 1, "metal", 0.45);
  c.rect(b.x0 + 15, b.y0 + 5, b.x1, FLOOR - 1, "paint", 0.35);
}

// ---------------------------------------------------------------- the real gate

function fireDrum(c: Canvas): void {
  const f = L.fireDrum;
  c.rect(f.x0, f.y0 + 4, f.x1, f.y1, "rust", (x, y) => {
    const rib = (y - f.y0) % 6 === 0 ? 0.2 : 0;
    const round = 0.15 - Math.abs(x - (f.x0 + f.x1) / 2) * 0.03;
    return 0.4 + rib + round + (hash(x, y, 27) - 0.5) * 0.15;
  });
  c.rect(f.x0, f.y0 + 4, f.x1, f.y0 + 4, "rust", 0.75);
  // Flames licking over the rim, with sparks.
  for (let y = f.y0 - 10; y < f.y0 + 4; y++) {
    for (let x = f.x0 + 1; x < f.x1; x++) {
      const h = (f.y0 + 4 - y) / 14;
      const width = 1 - h;
      const dx = Math.abs(x - (f.x0 + f.x1) / 2) / ((f.x1 - f.x0) / 2);
      if (dx > width + hash(x, y, 28) * 0.3) continue;
      c.glow(x, y, h < 0.3 ? 0xfff0a0 : h < 0.6 ? 0xffa030 : 0xd84a14);
    }
  }
  for (let i = 0; i < 6; i++) {
    c.glow(
      f.x0 + Math.floor(hash(i, 0, 29) * 16),
      f.y0 - 12 - Math.floor(hash(i, 1, 29) * 16),
      0xffc060,
    );
  }
}

function tankTraps(c: Canvas): void {
  const t = L.tankTraps;
  for (const x0 of [t.x0, t.x0 + 13]) {
    c.line(x0, t.y0, x0 + 11, FLOOR - 1, "rust", 0.7, 2);
    c.line(x0 + 11, t.y0, x0, FLOOR - 1, "rust", 0.5, 2);
    c.rect(x0 + 5, t.y0 + 6, x0 + 6, FLOOR - 1, "rust", 0.6);
  }
}

function sideDoor(c: Canvas): void {
  const d = L.sideDoor;
  // A concrete frame, then a riveted iron door.
  c.rect(d.x0 - 3, d.y0 - 3, d.x1 + 3, FLOOR - 1, "old", 0.18);
  c.rect(d.x0, d.y0, d.x1, FLOOR - 3, "rust", (x, y) => {
    const plank = (x - d.x0) % 9 === 0 ? -0.15 : 0;
    const rivet = (x - d.x0) % 9 === 4 && (y - d.y0) % 8 === 3 ? 0.35 : 0;
    const streak = hash(x, 0, 30) < 0.25 ? -0.1 : 0;
    return 0.35 + plank + rivet + streak + (hash(x, y, 31) - 0.5) * 0.12;
  });
  // A sliding hatch at eye level, a crack open.
  c.rect(d.x0 + 9, d.y0 + 18, d.x1 - 9, d.y0 + 23, "metal", 0.4);
  c.rect(d.x0 + 10, d.y0 + 20, d.x1 - 10, d.y0 + 21, "dark", 0.05);
  // Heavy bolt and handle.
  c.rect(d.x1 - 7, d.y0 + 34, d.x1 - 3, d.y0 + 36, "metal", 0.6);
  // A caged bulb over the door, and the stencilled post number.
  const mid = (d.x0 + d.x1) >> 1;
  c.glowRect(mid - 1, d.y0 - 9, mid + 1, d.y0 - 6, 0xffc060);
  c.rect(mid - 2, d.y0 - 10, mid + 2, d.y0 - 10, "metal", 0.4);
  c.rect(mid - 2, d.y0 - 5, mid + 2, d.y0 - 5, "metal", 0.4);
  text("POST 7", centredX("POST 7", mid), d.y0 - 18, 1, (x, y) => {
    if (hash(x, y, 32) > 0.15) c.set(x, y, "paint", 0.6);
  });
  text("NO PHOTOS", 838, 92, 1, (x, y) => {
    if (hash(x, y, 33) > 0.2) c.set(x, y, "paint", 0.5);
  });
}

function boom(c: Canvas): void {
  const b = L.boom;
  // The post and its counterweight.
  c.rect(b.x1 - 4, b.y0 + 1, b.x1, b.y1, "old", 0.4);
  c.rect(b.x1 - 3, b.y0 - 3, b.x1 + 3, b.y0 + 3, "dark", 0.25);
  // The arm: red and white, a bit bent.
  for (let x = b.x0; x < b.x1 - 3; x++) {
    const sag = x < b.x0 + 20 ? 1 : 0;
    const red = ((x - b.x0) >> 3) % 2 === 0;
    for (let y = b.y0 + sag; y <= b.y0 + 2 + sag; y++) {
      c.set(
        x,
        y,
        red ? "red" : "paint",
        red ? (y === b.y0 + sag ? 0.7 : 0.5) : 0.7,
      );
    }
  }
  // A dangling cardboard sign on the arm.
  c.rect(b.x0 + 26, b.y0 + 4, b.x0 + 42, b.y0 + 12, "dirt", 0.6);
  text("STOP", b.x0 + 27, b.y0 + 6, 1, (x, y) => c.set(x, y, "red", 0.5));
}

function hut(c: Canvas): void {
  const h = L.hut;
  // Corrugated walls.
  c.rect(h.x0, h.y0 + 4, h.x1, FLOOR - 1, "drab", (x, y) => {
    const rib = (x - h.x0) % 3;
    return (
      0.34 +
      (rib === 0 ? 0.12 : rib === 2 ? -0.1 : 0) +
      (hash(x, y, 34) < 0.06 ? -0.12 : 0)
    );
  });
  // A rusty roof sloping to the right.
  for (let x = h.x0 - 3; x <= h.x1 + 3; x++) {
    const top = h.y0 + Math.round((x - h.x0) * 0.08);
    c.rect(x, top, x, top + 4, "rust", (_, y) => (y === top ? 0.6 : 0.35));
  }
  // The lit window: a samovar and a glass of tea on the sill.
  for (let y = 98; y <= 112; y++) {
    for (let x = 959; x <= 980; x++)
      c.glow(x, y, bayerThreshold(x, y) < (y - 98) / 20 ? 0xd8702a : 0xffb050);
  }
  c.rect(958, 97, 981, 97, "rust", 0.5);
  c.rect(958, 113, 981, 113, "rust", 0.5);
  c.rect(969, 97, 969, 113, "rust", 0.4);
  // Samovar silhouette.
  c.rect(962, 101, 963, 102, "dark", 0.1);
  c.rect(961, 103, 965, 109, "dark", 0.1);
  c.rect(960, 105, 966, 107, "dark", 0.1);
  c.rect(962, 110, 964, 112, "dark", 0.1);
  c.rect(966, 107, 967, 107, "dark", 0.1); // the tap
  c.rect(973, 108, 975, 112, "dark", 0.15); // a glass in a holder
  // A door.
  c.rect(
    984,
    96,
    996,
    FLOOR - 1,
    "drab",
    (x) => 0.24 + ((x - 984) % 4 === 0 ? -0.08 : 0),
  );
  c.rect(993, 118, 994, 119, "metal", 0.6);
  // PAPERS, painted on a board.
  c.rect(956, 88, 982, 95, "paint", 0.45);
  text("PAPERS", centredX("PAPERS", 969), 89, 1, (x, y) =>
    c.set(x, y, "dark", 0.05),
  );
  // A stovepipe with smoke, and a wire antenna.
  c.rect(996, 70, 997, h.y0 + 4, "metal", 0.35);
  for (let i = 0; i < 18; i++) {
    const y = 68 - i;
    const x = 996 + Math.round(Math.sin(i / 3) * 2) - (i >> 2);
    if (hash(i, 0, 35) < 0.8)
      c.glowRect(x, y, x + 1 + (i >> 3), y, i < 8 ? 0x4a4a52 : 0x34343c);
  }
  c.line(954, h.y0 + 2, 948, 62, "metal", 0.4);
}

function floodlight(c: Canvas): void {
  const f = L.floodlight;
  c.rect(1012, f.y0 + 4, 1013, f.y1, "metal", 0.3);
  c.rect(f.x0, f.y0, f.x1, f.y0 + 4, "metal", 0.4);
  c.glowRect(f.x0 + 1, f.y0 + 3, f.x1 - 1, f.y0 + 5, 0xffc070);
  // Jersey barriers at the edge.
  c.rect(
    1002,
    130,
    1023,
    FLOOR - 1,
    "old",
    (x, y) => (y < 134 ? 0.5 : 0.36) + (hash(x, y, 36) - 0.5) * 0.1,
  );
}

/** Paint the whole scene into a canvas. */
function paint(): Canvas {
  const c = new Canvas();
  sky(c);
  towers(c);
  searchBeam(c);
  wall(c);
  barbedWire(c);
  ground(c);
  laneMarkings(c);

  roadSign(c);
  truck(c);
  pylon(c, L.havenSign.x0, L.vehicleGate.x0 - 2);
  pylon(c, L.vehicleGate.x1 + 2, L.havenSign.x1);
  vehicleGate(c);
  havenSign(c);
  turnstiles(c);
  booth(c);

  for (const x of [344, 470, 590, 700, 790]) wallCamera(c, x);
  poster(c, L.posterLeft, "OPT IN", "BE SAFE", false);
  poster(c, L.posterRight, "WE CARE", "OPT IN", true);
  searchlight(c);
  deadStreetlight(c, L.streetlight.x1 - 1);
  graffiti(c);
  puddle(c);
  litter(c);
  suitcase(c);

  fireDrum(c);
  tankTraps(c);
  sideDoor(c);
  boom(c);
  hut(c);
  floodlight(c);

  // The official gate: hard white floodlight on the gate and the ground.
  c.light({ x: 165, y: 70, rx: 90, ry: 70, strength: 0.25 });
  c.light({ x: 165, y: 156, rx: 130, ry: 34, strength: 0.4 });
  c.light({ x: 302, y: 156, rx: 50, ry: 22, strength: 0.35 });
  c.light({ x: 260, y: 120, rx: 30, ry: 30, strength: 0.2 });
  // The Haven's glow over the wall top, everywhere.
  for (let x = 0; x <= W; x += 128) {
    c.light({ x, y: 44, rx: 110, ry: 18, strength: 0.25, color: 0x7fd8e8 });
  }
  c.light({ x: 302, y: 150, rx: 40, ry: 20, strength: 0.3, color: 0xd8f0f0 });
  c.light({
    x: (L.puddle.x0 + L.puddle.x1) >> 1,
    y: 166,
    rx: 34,
    ry: 12,
    strength: 0.25,
    color: 0x7aa8c0,
  });
  // The real gate: fire, a bulb, the hut window and sodium light.
  c.light({ x: 831, y: 125, rx: 40, ry: 36, strength: 0.6, color: 0xff7a20 });
  c.light({ x: 831, y: 160, rx: 44, ry: 22, strength: 0.5, color: 0xff7a20 });
  c.light({ x: 831, y: 130, rx: 30, ry: 26, strength: 0.25 });
  c.light({ x: 906, y: 80, rx: 26, ry: 34, strength: 0.45, color: 0xffb040 });
  c.light({ x: 906, y: 90, rx: 20, ry: 30, strength: 0.15 });
  c.light({ x: 970, y: 152, rx: 34, ry: 16, strength: 0.4, color: 0xffa050 });
  c.light({ x: 996, y: 164, rx: 60, ry: 28, strength: 0.3 });
  c.light({ x: 956, y: 100, rx: 70, ry: 50, strength: 0.18 });
  c.light({ x: 866, y: 150, rx: 60, ry: 30, strength: 0.2 });
  c.light({ x: 996, y: 164, rx: 70, ry: 30, strength: 0.45, color: 0xffb050 });
  return c;
}

const falloff = (l: Light, x: number, y: number): number => {
  const dx = (x - l.x) / l.rx;
  const dy = (y - l.y) / l.ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  return d >= 1 ? 0 : (1 - d) * (1 - d);
};

/** Render the Haven gate as RGB pixels (CODE_W x CODE_H, 3 bytes each). */
export function renderHavenGate(): Uint8Array {
  const c = paint();
  const out = new Uint8Array(W * H * 3);
  const white = c.lights.filter((l) => l.color === undefined);
  const coloured = c.lights.filter((l) => l.color !== undefined);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let col: Rgb;
      if (c.emit[i] >= 0) {
        col = rgb(c.emit[i]);
      } else {
        const ramp = RAMPS[MATERIALS[c.mat[i]]];
        let s = c.shade[i] - 0.06; // it's night
        for (const l of white) s += falloff(l, x, y) * l.strength;
        col = rgb(ramp[ditherLevel(s, ramp.length, x, y)]);

        let best = 0;
        let tint = 0;
        for (const l of coloured) {
          const w = falloff(l, x, y) * l.strength;
          if (w > best) {
            best = w;
            tint = l.color!;
          }
        }
        if (best > 0 && bayerThreshold(x + 1, y + 2) < best) {
          const t = rgb(tint);
          col = col.map((v, k) =>
            Math.min(255, Math.round(v * 0.55 + t[k] * 0.45 * (0.35 + best))),
          ) as Rgb;
        }
      }
      out.set(col, i * 3);
    }
  }
  return out;
}
