/**
 * Generator for the virtual restroom's background: the LooV, the bar
 * restroom's "corporate metaverse" instance. Where the real restroom is a
 * grimy box behind a door, this one is everything a facilities brochure
 * promises: pastel tiles, a spotless checkered floor, a floating banner, a
 * hand dryer with a smiley face, and two cheerful stalls.
 *
 * Deliberately low-detail: big flat shapes, soft dithered gradients and
 * a thin lilac outline, the opposite of the dark, busy street and bar.
 *
 * Positions are shared with the game (src/stages/vrRestroomLayout.ts).
 * Deterministic, no runtime dependencies, so it can run in Node.
 */
import { bayerThreshold } from "../../src/sprites/dither.ts";
import {
  VR_FLOOR_Y,
  VR_H,
  VR_LAYOUT as L,
  VR_W,
  type VrRect,
} from "../../src/stages/vrRestroomLayout.ts";

const C = {
  outline: 0x9a8cc8,
  ceiling: 0xf6eeff,
  ceilingShade: 0xe8dcff,
  wallTop: 0xd8f6ff,
  wallBottom: 0xeffcf4,
  grout: 0xffffff,
  skirting: 0xc8b6ff,
  floorA: 0xffffff,
  floorB: 0xe4daff,
  floorFar: 0xd2c6f4,
  shadow: 0xcabdf0,
  banner: 0xff7ac8,
  bannerShade: 0xe0559f,
  white: 0xffffff,
  sparkle: 0xfff6a8,
  portal: 0x45e6e6,
  portalDeep: 0x9af4f4,
  mirror: 0xcdeeff,
  mirrorShine: 0xf4fbff,
  counterFront: 0xf0e8ff,
  basin: 0xc8e2ff,
  tap: 0xffc0e4,
  dryerBand: 0xff7ac8,
  stallOne: 0xffb8dc,
  stallOneShade: 0xf39ac8,
  stallTwo: 0xb8e6ff,
  stallTwoShade: 0x95d2f4,
  occupied: 0xff5a7a,
  nukePanel: 0xf4f0ff,
  nukeRed: 0xff3a5a,
  nukeRedLight: 0xff9aae,
  glass: 0xbfe8ff,
  hazard: 0xffd84a,
  freshener: 0xc8b6ff,
  puddle: 0xa8dcff,
  puddleLight: 0xd8f0ff,
  towel: 0xfff2a8,
  mess: 0xffb0d8,
  messLight: 0xffe0f0,
  face: 0x6a5a9a,
  blush: 0xff9ac8,
  text: 0xffffff,
  portalText: 0x2bb8c8,
} as const;

/** A 3x5 pixel font, just the letters the room needs. */
const FONT: Record<string, string[]> = {
  W: ["X.X", "X.X", "X.X", "XXX", "X.X"],
  E: ["XXX", "X..", "XX.", "X..", "XXX"],
  L: ["X..", "X..", "X..", "X..", "XXX"],
  C: [".XX", "X..", "X..", "X..", ".XX"],
  O: [".X.", "X.X", "X.X", "X.X", ".X."],
  M: ["X.X", "XXX", "XXX", "X.X", "X.X"],
  T: ["XXX", ".X.", ".X.", ".X.", ".X."],
  V: ["X.X", "X.X", "X.X", "X.X", ".X."],
  R: ["XX.", "X.X", "XX.", "X.X", "X.X"],
  S: [".XX", "X..", ".X.", "..X", "XX."],
  G: [".XX", "X..", "X.X", "X.X", ".XX"],
  U: ["X.X", "X.X", "X.X", "X.X", "XXX"],
  H: ["X.X", "X.X", "XXX", "X.X", "X.X"],
  N: ["X.X", "XXX", "XXX", "XXX", "X.X"],
  K: ["X.X", "X.X", "XX.", "X.X", "X.X"],
  "1": [".X.", "XX.", ".X.", ".X.", "XXX"],
  "2": ["XX.", "..X", ".X.", "X..", "XXX"],
  " ": ["...", "...", "...", "...", "..."],
};

/** Which row of floor squares a floor line is in: rows get taller nearer. */
function floorRow(fy: number): number {
  let row = 0;
  for (let top = 0, h = 5; top + h <= fy; top += h, h += 2) row++;
  return row;
}

/** Width of a line of text in the pixel font. */
export const textWidth = (text: string): number => text.length * 4 - 1;

export function renderVrRestroom(): Uint8Array {
  const px = new Uint32Array(VR_W * VR_H);
  const set = (x: number, y: number, c: number) => {
    if (x >= 0 && y >= 0 && x < VR_W && y < VR_H) px[y * VR_W + x] = c;
  };
  const get = (x: number, y: number) => px[y * VR_W + x];
  /** Two colours mixed by `t` (0..1) with ordered dithering. */
  const dither = (x: number, y: number, a: number, b: number, t: number) =>
    t > bayerThreshold(x, y) ? b : a;
  const fill = (r: VrRect, c: number) => {
    for (let y = r.y0; y <= r.y1; y++)
      for (let x = r.x0; x <= r.x1; x++) set(x, y, c);
  };
  const outline = (r: VrRect, c: number = C.outline) => {
    for (let x = r.x0; x <= r.x1; x++) {
      set(x, r.y0, c);
      set(x, r.y1, c);
    }
    for (let y = r.y0; y <= r.y1; y++) {
      set(r.x0, y, c);
      set(r.x1, y, c);
    }
  };
  const text = (s: string, x: number, y: number, c: number) => {
    [...s].forEach((ch, i) => {
      const glyph = FONT[ch] ?? FONT[" "];
      glyph.forEach((row, gy) =>
        [...row].forEach((p, gx) => {
          if (p === "X") set(x + i * 4 + gx, y + gy, c);
        }),
      );
    });
  };
  const sparkle = (x: number, y: number) => {
    set(x, y, C.white);
    set(x - 1, y, C.sparkle);
    set(x + 1, y, C.sparkle);
    set(x, y - 1, C.sparkle);
    set(x, y + 1, C.sparkle);
  };

  // Ceiling, then tiled wall, then a checkered floor.
  for (let y = 0; y < VR_H; y++) {
    for (let x = 0; x < VR_W; x++) {
      if (y < 30) {
        set(x, y, dither(x, y, C.ceiling, C.ceilingShade, y / 40));
      } else if (y < VR_FLOOR_Y - 4) {
        const t = (y - 30) / (VR_FLOOR_Y - 34);
        const grout = (x % 12 === 0 || (y - 30) % 12 === 0) && y > 30;
        set(x, y, grout ? C.grout : dither(x, y, C.wallTop, C.wallBottom, t));
      } else if (y < VR_FLOOR_Y) {
        set(x, y, C.skirting);
      } else {
        // Squares get taller towards the front; the far rows fade to lilac.
        const fy = y - VR_FLOOR_Y;
        const row = floorRow(fy);
        const col = Math.floor(x / 16);
        const base = (row + col) % 2 === 0 ? C.floorA : C.floorB;
        set(x, y, dither(x, y, base, C.floorFar, 0.4 - fy / 30));
      }
    }
  }
  for (let x = 0; x < VR_W; x++) set(x, 30, C.outline);

  // Round ceiling lights.
  for (const cx of [40, 128, 216]) {
    for (let y = 0; y < 8; y++)
      for (let x = cx - 10; x <= cx + 10; x++) {
        const d = ((x - cx) / 10) ** 2 + (y / 7) ** 2;
        if (d < 1) set(x, y, d > 0.7 ? C.outline : C.white);
      }
  }

  // The banner, floating with a soft shadow on the wall.
  const b = L.banner;
  fill({ x0: b.x0 + 3, y0: b.y1 + 2, x1: b.x1 + 3, y1: b.y1 + 3 }, C.shadow);
  fill(b, C.banner);
  fill({ x0: b.x0, y0: b.y1 - 2, x1: b.x1, y1: b.y1 }, C.bannerShade);
  outline(b, C.bannerShade);
  const words = "WELCOME TO THE LOOV";
  text(
    words,
    Math.round((b.x0 + b.x1 + 1 - textWidth(words)) / 2),
    b.y0 + 5,
    C.text,
  );
  sparkle(b.x0 - 6, b.y0 + 4);
  sparkle(b.x1 + 7, b.y0 + 10);

  // The LOG OUT door: a glowing portal in a white frame.
  const door = L.logOut;
  fill(door, C.white);
  const inner = {
    x0: door.x0 + 3,
    y0: door.y0 + 3,
    x1: door.x1 - 3,
    y1: door.y1,
  };
  for (let y = inner.y0; y <= inner.y1; y++)
    for (let x = inner.x0; x <= inner.x1; x++) {
      const t = (y - inner.y0) / (inner.y1 - inner.y0);
      set(x, y, dither(x, y, C.portal, C.portalDeep, 0.2 + t * 0.7));
    }
  outline(door);
  const sign = "LOG OUT";
  text(
    sign,
    Math.round((door.x0 + door.x1 + 1 - textWidth(sign)) / 2),
    door.y0 - 9,
    C.portalText,
  );
  sparkle(door.x0 + 9, door.y0 + 20);
  sparkle(door.x1 - 8, door.y0 + 45);

  // The mirror, with diagonal shine.
  const m = L.mirror;
  fill(m, C.mirror);
  for (let y = m.y0; y <= m.y1; y++)
    for (let x = m.x0; x <= m.x1; x++) {
      const d = (x - m.x0 + (y - m.y0)) % 28;
      if (d < 3 || d === 6) set(x, y, C.mirrorShine);
    }
  outline(m, C.white);
  outline({ x0: m.x0 - 1, y0: m.y0 - 1, x1: m.x1 + 1, y1: m.y1 + 1 });

  // The sinks: a white counter with two basins and pink taps.
  const s = L.sinks;
  fill({ x0: s.x0 + 2, y0: s.y1 + 1, x1: s.x1 + 2, y1: s.y1 + 3 }, C.shadow);
  fill(s, C.counterFront);
  fill({ x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y0 + 4 }, C.white);
  outline(s);
  for (const cx of [s.x0 + 15, s.x1 - 15]) {
    for (let x = cx - 9; x <= cx + 9; x++)
      for (let y = s.y0 + 1; y <= s.y0 + 3; y++) set(x, y, C.basin);
    fill({ x0: cx - 1, y0: s.y0 - 5, x1: cx + 1, y1: s.y0 - 1 }, C.tap);
    fill({ x0: cx - 1, y0: s.y0 - 5, x1: cx + 4, y1: s.y0 - 4 }, C.tap);
  }

  // The hand dryer, smiling.
  const d = L.dryer;
  fill(d, C.white);
  fill({ x0: d.x0, y0: d.y0 + 6, x1: d.x1, y1: d.y0 + 7 }, C.dryerBand);
  fill({ x0: d.x0 + 6, y0: d.y1 + 1, x1: d.x1 - 6, y1: d.y1 + 2 }, C.outline);
  outline(d);
  set(d.x0 + 5, d.y0 + 11, C.outline);
  set(d.x1 - 5, d.y0 + 11, C.outline);
  for (let x = d.x0 + 5; x <= d.x1 - 5; x++) set(x, d.y0 + 15, C.outline);
  set(d.x0 + 4, d.y0 + 14, C.outline);
  set(d.x1 - 4, d.y0 + 14, C.outline);

  // The light switch: a white plate with a pink toggle.
  const ls = L.lightSwitch;
  fill(ls, C.white);
  outline(ls);
  fill(
    { x0: ls.x0 + 2, y0: ls.y0 + 3, x1: ls.x1 - 2, y1: ls.y0 + 5 },
    C.banner,
  );

  // The air freshener: a little box with a lilac band and a nozzle.
  const f = L.freshener;
  fill(f, C.white);
  fill({ x0: f.x0, y0: f.y0 + 5, x1: f.x1, y1: f.y0 + 8 }, C.freshener);
  outline(f);
  fill({ x0: f.x0 + 4, y0: f.y1 + 1, x1: f.x1 - 4, y1: f.y1 + 2 }, C.outline);
  sparkle(f.x1 + 4, f.y1 + 4);

  // The NUKE console: a panel with hazard stripes along the top, NUKE in
  // red, and a big red button under a glass dome.
  const n = L.nuke;
  fill({ x0: n.x0 + 2, y0: n.y1 + 1, x1: n.x1 + 2, y1: n.y1 + 2 }, C.shadow);
  fill(n, C.nukePanel);
  for (let y = n.y0 + 1; y <= n.y0 + 4; y++)
    for (let x = n.x0 + 1; x < n.x1; x++)
      set(x, y, Math.floor((x + y) / 3) % 2 === 0 ? C.hazard : C.white);
  outline(n);
  text(
    "NUKE",
    Math.round((n.x0 + n.x1 + 1 - textWidth("NUKE")) / 2),
    n.y0 + 8,
    C.nukeRed,
  );
  const bx = Math.round((n.x0 + n.x1) / 2);
  const by = n.y0 + 28;
  for (let y = by - 10; y <= by + 8; y++)
    for (let x = bx - 8; x <= bx + 8; x++) {
      const d = ((x - bx) / 8) ** 2 + ((y - by) / 9) ** 2;
      const b = ((x - bx) / 5) ** 2 + ((y - by - 2) / 5) ** 2;
      if (b < 1) set(x, y, b < 0.3 && y < by + 2 ? C.nukeRedLight : C.nukeRed);
      else if (d < 1 && d > 0.75) set(x, y, C.glass);
    }
  fill({ x0: bx - 7, y0: by + 9, x1: bx + 7, y1: by + 10 }, C.outline);
  fill({ x0: n.x0 + 4, y0: n.y1 - 8, x1: n.x1 - 4, y1: n.y1 - 4 }, C.glass);
  outline({ x0: n.x0 + 4, y0: n.y1 - 8, x1: n.x1 - 4, y1: n.y1 - 4 });
  set(n.x1 - 6, n.y1 - 6, C.occupied); // locked: admin only

  // Two stalls: pastel doors with a gap at the bottom.
  const stall = (r: VrRect, door: number, shade: number, n: string) => {
    fill(r, C.white);
    const panel = { x0: r.x0 + 3, y0: r.y0 + 3, x1: r.x1 - 3, y1: r.y1 - 6 };
    for (let y = panel.y0; y <= panel.y1; y++)
      for (let x = panel.x0; x <= panel.x1; x++) {
        const t = (x - panel.x0) / (panel.x1 - panel.x0);
        set(x, y, dither(x, y, door, shade, t * 0.8));
      }
    outline(panel);
    // Under the door: floor shows through.
    for (let y = panel.y1 + 1; y <= r.y1; y++)
      for (let x = panel.x0; x <= panel.x1; x++)
        set(x, y, dither(x, y, C.floorB, C.shadow, 0.6));
    outline(r);
    // Number plate and lock indicator.
    const cx = Math.round((r.x0 + r.x1) / 2);
    fill({ x0: cx - 4, y0: r.y0 + 10, x1: cx + 4, y1: r.y0 + 18 }, C.white);
    outline({ x0: cx - 4, y0: r.y0 + 10, x1: cx + 4, y1: r.y0 + 18 });
    text(n, cx - 1, r.y0 + 12, C.outline);
    return panel;
  };
  stall(L.stallOne, C.stallOne, C.stallOneShade, "1");
  const two = stall(L.stallTwo, C.stallTwo, C.stallTwoShade, "2");
  // Stall two is locked: a red dot by the handle.
  const lockY = Math.round((two.y0 + two.y1) / 2);
  fill(
    { x0: two.x0 + 4, y0: lockY - 1, x1: two.x0 + 6, y1: lockY + 1 },
    C.occupied,
  );

  // The filth, as the LooV renders it: not what it really is, just little
  // pastel shapes with smiley faces.
  const face = (cx: number, cy: number) => {
    set(cx - 2, cy, C.face);
    set(cx + 2, cy, C.face);
    set(cx - 2, cy + 2, C.face);
    for (let x = cx - 1; x <= cx + 1; x++) set(x, cy + 3, C.face);
    set(cx + 2, cy + 2, C.face);
    set(cx - 4, cy + 2, C.blush);
    set(cx + 4, cy + 2, C.blush);
  };
  const floorShadow = (r: VrRect) => {
    for (let x = r.x0 + 1; x <= r.x1 + 1; x++) set(x, r.y1 + 1, C.shadow);
  };
  // A little cube (the puddle).
  const cube = L.puddle;
  floorShadow(cube);
  fill(cube, C.puddle);
  fill(
    { x0: cube.x0, y0: cube.y0, x1: cube.x1, y1: cube.y0 + 2 },
    C.puddleLight,
  );
  outline(cube);
  face(Math.round((cube.x0 + cube.x1) / 2), cube.y0 + 4);
  // A triangle (the paper towel).
  const tri = L.towel;
  floorShadow(tri);
  const tcx = (tri.x0 + tri.x1) / 2;
  const th = tri.y1 - tri.y0;
  for (let y = tri.y0; y <= tri.y1; y++) {
    const half = ((y - tri.y0) / th) * ((tri.x1 - tri.x0) / 2);
    for (let x = Math.round(tcx - half); x <= Math.round(tcx + half); x++) {
      const edge = x === Math.round(tcx - half) || x === Math.round(tcx + half);
      set(x, y, edge || y === tri.y1 ? C.outline : C.towel);
    }
  }
  face(Math.round(tcx), tri.y0 + 5);
  // A ball (the hot mess).
  const ball = L.mess;
  floorShadow(ball);
  const ballX = (ball.x0 + ball.x1) / 2;
  const ballY = (ball.y0 + ball.y1) / 2;
  const ballR = (ball.x1 - ball.x0) / 2;
  for (let y = ball.y0; y <= ball.y1; y++)
    for (let x = ball.x0; x <= ball.x1; x++) {
      const d = Math.hypot(x - ballX, y - ballY) / ballR;
      if (d < 0.8)
        set(x, y, d < 0.35 && y < ballY && x < ballX ? C.messLight : C.mess);
      else if (d < 1.05) set(x, y, C.outline);
    }
  face(Math.round(ballX), Math.round(ballY) - 1);

  // A few sparkles on the wall, because everything in here sparkles.
  for (const [x, y] of [
    [144, 44],
    [114, 118],
    [44, 120],
    [252, 70],
  ])
    sparkle(x, y);

  const rgb = new Uint8Array(VR_W * VR_H * 3);
  for (let i = 0; i < VR_W * VR_H; i++) {
    const c = get(i % VR_W, Math.floor(i / VR_W));
    rgb[i * 3] = (c >> 16) & 255;
    rgb[i * 3 + 1] = (c >> 8) & 255;
    rgb[i * 3 + 2] = c & 255;
  }
  return rgb;
}
