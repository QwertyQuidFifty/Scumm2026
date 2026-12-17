import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HAVEN_FOREGROUND_GAP,
  HAVEN_FOREGROUND_PILLAR,
  HAVEN_FOREGROUND_TALL,
  HAVEN_H,
  HAVEN_LAYOUT,
  HAVEN_PIXEL,
  HAVEN_SUITCASE,
  HAVEN_W,
  HAVEN_CITY_SPEED,
} from "../src/stages/havenGateLayout.ts";
import {
  HAVEN_ARRIVAL,
  HAVEN_FLOOR_BOTTOM,
  HAVEN_FLOOR_TOP,
  HAVEN_GATE_RESPONSES,
  HAVEN_GATE_NPCS,
  HAVEN_GATE_STAGE_ID,
  HAVEN_GATE_TRANSITIONS,
  HAVEN_PAN_RIGHT_AT,
  HAVEN_ROAD_OUT_ID,
  NEWBIE_AT,
  createHavenGateStage,
  HAVEN_CITY,
} from "../src/stages/havenGateStage.ts";
import {
  MAP_HAVEN_TO_GATE_ID,
  MAP_PLACES,
  OVERWORLD_RESPONSES,
  OVERWORLD_STAGE_ID,
  createOverworldStage,
} from "../src/stages/overworldStage.ts";
import {
  CODE_FLOOR_Y,
  CODE_H,
  CODE_LAYOUT,
  CODE_W,
  renderHavenGate,
} from "../tools/havenGate/havenGateArt.ts";
import { readFileSync } from "node:fs";
import { readPng } from "./pngPixels.ts";

const stage = createHavenGateStage();
const SCREEN_W = 1024;

/** Inside the walkable floor (ray casting). */
function onFloor(p: { x: number; y: number }): boolean {
  const poly = stage.walkableArea;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (
      a.y > p.y !== b.y > p.y &&
      p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
    ) {
      inside = !inside;
    }
  }
  return inside && p.y >= HAVEN_FLOOR_TOP && p.y <= HAVEN_FLOOR_BOTTOM;
}

test("the Haven gate is over two screens wide and walkable end to end", () => {
  assert.equal(stage.backgroundWidth, HAVEN_W * HAVEN_PIXEL);
  assert.ok(stage.backgroundWidth > 2 * SCREEN_W);
  const xs = stage.walkableArea.map((p) => p.x);
  assert.ok(Math.min(...xs) <= 16);
  assert.ok(Math.max(...xs) >= stage.backgroundWidth - 16);
  assert.ok(onFloor(stage.characterStartPosition));
  assert.ok(onFloor(HAVEN_ARRIVAL));
});

test("every feature sits inside the picture, with a spot to stand on the floor", () => {
  for (const [name, r] of Object.entries(HAVEN_LAYOUT)) {
    assert.ok(r.x0 >= 0 && r.x1 < HAVEN_W && r.x0 < r.x1, name);
    assert.ok(r.y0 >= 0 && r.y1 < HAVEN_H && r.y0 < r.y1, name);
  }
  for (const object of stage.objects) {
    const spot = stage.interactionPoints?.get(object.id);
    assert.ok(spot, `${object.id} has an interaction point`);
    assert.ok(onFloor(spot), `${object.id}'s spot is on the floor`);
  }
});

test("everything in the scene can be looked at", () => {
  for (const object of stage.objects) {
    assert.ok(HAVEN_GATE_RESPONSES[object.id]?.look, object.id);
  }
});

test("all three parts of the scene are there: official gate, wall, real gate", () => {
  const ids = stage.objects.map((o) => o.id);
  for (const id of [
    "haven-vehicle-gate",
    "haven-turnstiles",
    "haven-booth",
    "haven-poster-left",
    "haven-poster-right",
    "haven-side-door",
    "haven-hut",
    "haven-fire-drum",
  ]) {
    assert.ok(ids.includes(id), id);
  }
  // In order along the wall, each on its own screen.
  const screen = (r: { x0: number; x1: number }): number =>
    Math.floor((((r.x0 + r.x1) / 2) * HAVEN_PIXEL) / SCREEN_W);
  assert.equal(screen(HAVEN_LAYOUT.vehicleGate), 0);
  assert.equal(screen(HAVEN_LAYOUT.posterRight), 1);
  assert.equal(screen(HAVEN_LAYOUT.sideDoor), 2);
});

test("nothing grim along the wall is in view from the intake guard", () => {
  // The camera keeps the player in the middle: standing by the guard,
  // you see half a screen either side.
  for (const name of ["graffiti", "streetlight", "bin"] as const) {
    const r = HAVEN_LAYOUT[name];
    assert.ok(
      r.x0 * HAVEN_PIXEL - NEWBIE_AT.x > SCREEN_W,
      `${name} is out of sight of the gate`,
    );
  }
});

test("walking to the gate on the map comes here, and the road out goes back", () => {
  const map = createOverworldStage();
  const place = map.objects.find((o) => o.id === MAP_PLACES.havenGate);
  assert.equal(place?.defaultAction, "walk");

  const into = HAVEN_GATE_TRANSITIONS.find(
    (t) => t.triggerObjectId === MAP_PLACES.havenGate,
  );
  assert.equal(into?.triggerObjectId, MAP_PLACES.havenGate);
  assert.equal(into?.toStageId, HAVEN_GATE_STAGE_ID);
  assert.deepEqual(into?.targetPosition, HAVEN_ARRIVAL);

  const out = HAVEN_GATE_TRANSITIONS.find(
    (t) => t.fromStageId === HAVEN_GATE_STAGE_ID,
  );
  assert.equal(out?.triggerObjectId, HAVEN_ROAD_OUT_ID);
  assert.equal(out?.toStageId, OVERWORLD_STAGE_ID);
  const road = stage.objects.find((o) => o.id === HAVEN_ROAD_OUT_ID);
  assert.equal(road?.defaultAction, "walk");
  const gap = HAVEN_LAYOUT.roadOut;
  assert.ok(
    gap.x0 >= HAVEN_FOREGROUND_GAP.x0 && gap.x1 <= HAVEN_FOREGROUND_GAP.x1,
    "the way out is the gap in the foreground",
  );
  const spot = stage.interactionPoints?.get(HAVEN_ROAD_OUT_ID);
  for (const p of [spot!, HAVEN_ARRIVAL]) {
    const col = p.x / HAVEN_PIXEL;
    assert.ok(col > HAVEN_FOREGROUND_GAP.x0 && col < HAVEN_FOREGROUND_GAP.x1);
    assert.ok(onFloor(p));
  }
  assert.equal(into?.targetFacing, "up");
});

// The foreground layer, in art pixels: the topmost opaque row of each column.
const fg = readPng("public/assets/haven-gate-foreground.png");
const fgTop = (col: number): number => {
  for (let y = 0; y < HAVEN_H; y++) {
    const i = ((y * HAVEN_PIXEL + 1) * fg.width + col * HAVEN_PIXEL + 1) * 4;
    if (fg.pixels[i + 3] > 0) return y;
  }
  return HAVEN_H;
};
const cols = (x0: number, x1: number) =>
  Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i);

test("the foreground covers the picture and is drawn in front of everyone", () => {
  assert.equal(fg.width, HAVEN_W * HAVEN_PIXEL);
  assert.equal(fg.height, HAVEN_H * HAVEN_PIXEL);
  // The overlay list imports Pixi, so check its source.
  const source = readFileSync("src/StageOverlayAssets.ts", "utf8");
  const start = source.indexOf('id: "haven-gate-foreground"');
  assert.ok(start > 0, "the foreground is an overlay");
  const def = source.slice(start, source.indexOf("pngPath", start) + 60);
  assert.match(def, /stageName: "haven-gate"/);
  assert.match(def, /zIndexType: "foreground"/);
  assert.match(def, /visible: true/);
  assert.match(def, /position: \{ x: 0, y: 40 \+ 768 \}/);
  assert.match(def, /width: 2252,\s+height: 768/);
  assert.match(def, /pngPath: ".\/assets\/haven-gate-foreground.png"/);
});

test("the foreground runs most of the way across, with a clear gap facing the gate", () => {
  const covered = cols(0, HAVEN_W - 1).filter((c) => fgTop(c) < HAVEN_H);
  assert.ok(covered.length > HAVEN_W * 0.75, `${covered.length} columns`);
  for (const c of cols(HAVEN_FOREGROUND_GAP.x0, HAVEN_FOREGROUND_GAP.x1)) {
    assert.equal(fgTop(c), HAVEN_H, `gap column ${c} is open`);
  }
  // The gap faces the official gate's intake, where the newbie stands.
  const newbie = NEWBIE_AT.x / HAVEN_PIXEL;
  assert.ok(
    Math.abs(newbie - (HAVEN_FOREGROUND_GAP.x0 + HAVEN_FOREGROUND_GAP.x1) / 2) <
      30,
  );
});

test("the gap is framed by tall fencing and its floor is clear", () => {
  const G = HAVEN_FOREGROUND_GAP;
  const lowest = Math.min(
    ...cols(G.x1 + 20, HAVEN_FOREGROUND_PILLAR.x0 - 8).map(fgTop),
  );
  for (const side of [G.x0 - 2, G.x1 + 2]) {
    assert.ok(
      fgTop(side) < lowest - 30,
      `side ${side}: ${fgTop(side)} vs ${lowest}`,
    );
  }
  // The painting's rubble in the gap is painted over with floor.
  const bg = readPng("public/assets/haven-gate.png");
  const luma = (y0: number, y1: number) => {
    let sum = 0;
    let n = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = G.x0 + 4; x <= G.x1 - 4; x++) {
        const i = (y * bg.width + x) * 4;
        sum += bg.pixels[i] + bg.pixels[i + 1] + bg.pixels[i + 2];
        n++;
      }
    }
    return sum / n;
  };
  assert.ok(luma(176, HAVEN_H - 1) > luma(150, 163) * 0.75, "no dark mound");
});

test("a pillar taller than the screen stands at the first screen's right edge", () => {
  const P = HAVEN_FOREGROUND_PILLAR;
  for (const c of cols(P.x0, P.x1)) assert.equal(fgTop(c), 0, `column ${c}`);
  assert.ok(
    P.x0 * HAVEN_PIXEL < SCREEN_W && (P.x1 + 1) * HAVEN_PIXEL > SCREEN_W,
  );
  // Nothing to click is hidden behind it.
  for (const [name, r] of Object.entries(HAVEN_LAYOUT)) {
    if (name === "towers") continue; // the skyline, behind everything
    assert.ok(r.x1 < P.x0 - 2 || r.x0 > P.x1 + 2, name);
  }
});

test("past the gap's frame and the pillar, the foreground is tallest towards POST 7, which stays in view", () => {
  const { x0, x1 } = HAVEN_FOREGROUND_TALL;
  const P = HAVEN_FOREGROUND_PILLAR;
  const tallest = Math.min(...cols(x0, x1).map(fgTop));
  const elsewhere = Math.min(
    ...cols(HAVEN_FOREGROUND_GAP.x1 + 20, P.x0 - 8).map(fgTop),
    ...cols(P.x1 + 8, x0 - 1).map(fgTop),
  );
  assert.ok(tallest < elsewhere - 10, `${tallest} vs ${elsewhere}`);
  // It hides the feet of anyone walking along the wall there...
  const wallWalkFeet = (HAVEN_FLOOR_TOP + 20 - 40) / HAVEN_PIXEL;
  assert.ok(tallest < wallWalkFeet, `${tallest}`);
  // ...but not over POST 7, its hut or the fire drum.
  const L = HAVEN_LAYOUT;
  for (const r of [L.sideDoor, L.hut, L.fireDrum, L.boom]) {
    for (const c of cols(r.x0, r.x1)) assert.ok(fgTop(c) >= r.y1, `${c}`);
  }
});

test("the foreground hides none of the crowd at the official gate", () => {
  for (const npc of HAVEN_GATE_NPCS) {
    const col = Math.round(npc.position.x / HAVEN_PIXEL);
    const feet = (npc.position.y - 40) / HAVEN_PIXEL;
    for (const c of cols(col - 3, col + 3)) {
      assert.ok(fgTop(c) > feet, `${npc.id} at column ${c}`);
    }
  }
});

test("the code-drawn art renders the whole scene, the same every time", () => {
  const a = renderHavenGate();
  assert.equal(a.length, CODE_W * CODE_H * 3);
  assert.deepEqual(renderHavenGate(), a);

  const px = (x: number, y: number): number[] => {
    const i = (y * CODE_W + x) * 3;
    return [a[i], a[i + 1], a[i + 2]];
  };
  const bright = (x: number, y: number): number =>
    px(x, y).reduce((s, v) => s + v, 0);
  // The booth's window is lit white; the fire glows orange; the night sky
  // is dark.
  const b = CODE_LAYOUT.booth;
  assert.ok(bright((b.x0 + b.x1) >> 1, b.y0 + 18) > 600);
  const f = CODE_LAYOUT.fireDrum;
  const [r, , bl] = px((f.x0 + f.x1) >> 1, f.y0 - 4);
  assert.ok(r > 200 && bl < 120, "the fire is orange");
  let sky = 0;
  for (let x = 0; x < CODE_W; x++) sky += bright(x, 0);
  assert.ok(sky / CODE_W < 60, "the sky is dark");
  // The ground starts where the layout says.
  assert.ok(bright(380, CODE_FLOOR_Y + 20) < 300);
});

test("the game's background is the dithered repaint, at the layout's size", () => {
  const png = readFileSync("public/assets/haven-gate.png");
  assert.equal(png.readUInt32BE(16), HAVEN_W);
  assert.equal(png.readUInt32BE(20), HAVEN_H);
  // The suitcase painted in by the dither script is where the layout says.
  const script = readFileSync("tools/havenGate/dither_generated.py", "utf8");
  const s = HAVEN_SUITCASE;
  assert.ok(script.includes(`SUITCASE = (${s.x0}, ${s.y0}, ${s.x1}, ${s.y1})`));
  assert.ok(script.includes(`W, H = ${HAVEN_W}, ${HAVEN_H}`));
});

test("the view pans right only when the brush nears the screen's edge, by the pillar", () => {
  assert.deepEqual(stage.cameraPanAt, { right: HAVEN_PAN_RIGHT_AT });
  assert.ok(
    HAVEN_PAN_RIGHT_AT >= 0.85,
    "much nearer the edge than usual (0.65)",
  );
  // From the first screen, the pan starts just before the pillar.
  const panAt = SCREEN_W * HAVEN_PAN_RIGHT_AT;
  const pillar = HAVEN_FOREGROUND_PILLAR.x0 * HAVEN_PIXEL;
  assert.ok(panAt < pillar && pillar - panAt < 80, `${panAt} vs ${pillar}`);
});

test("once the gate is open to him, clicking the Haven on the map goes to the gate", () => {
  const map = createOverworldStage();
  const ids = map.objects.map((o) => o.id);
  const toGate = map.objects.find((o) => o.id === MAP_HAVEN_TO_GATE_ID)!;
  const haven = map.objects.find((o) => o.id === "map-haven")!;
  const gate = map.objects.find((o) => o.id === MAP_PLACES.havenGate)!;
  // Same shape as the Haven, unlocked with the gate, walked to.
  assert.deepEqual(toGate.polygon, haven.polygon);
  assert.equal(toGate.requiresFlag, gate.requiresFlag);
  assert.equal(toGate.defaultAction, "walk");
  // Later objects win clicks: over the Haven, under the gate itself.
  assert.ok(ids.indexOf("map-haven") < ids.indexOf(MAP_HAVEN_TO_GATE_ID));
  assert.ok(
    ids.indexOf(MAP_HAVEN_TO_GATE_ID) < ids.indexOf(MAP_PLACES.havenGate),
  );
  assert.deepEqual(
    map.interactionPoints?.get(MAP_HAVEN_TO_GATE_ID),
    map.interactionPoints?.get(MAP_PLACES.havenGate),
  );
  const t = HAVEN_GATE_TRANSITIONS.find(
    (tr) => tr.triggerObjectId === MAP_HAVEN_TO_GATE_ID,
  );
  assert.equal(t?.toStageId, HAVEN_GATE_STAGE_ID);
  assert.deepEqual(t?.targetPosition, HAVEN_ARRIVAL);
  assert.ok(OVERWORLD_RESPONSES[MAP_HAVEN_TO_GATE_ID]?.look);
});

test("the city over the wall is a backdrop, panning more slowly", () => {
  const stage = createHavenGateStage();
  const [city] = stage.backdrops ?? [];
  assert.equal(city.assetKey, HAVEN_CITY);
  assert.equal(city.speed, HAVEN_CITY_SPEED);
  assert.ok(city.speed > 0.5 && city.speed < 1);
  assert.ok(
    readFileSync("src/AssetManager.ts", "utf8").includes(`"${HAVEN_CITY}"`),
  );
  const back = readPng(`public/assets/${HAVEN_CITY}.png`);
  const front = readPng("public/assets/haven-gate.png");
  assert.deepEqual([back.width, back.height], [HAVEN_W, HAVEN_H]);
  const alpha = (p: typeof front, x: number, y: number) =>
    p.pixels[(y * p.width + x) * 4 + 3];
  let open = 0;
  let wireOpen = 0;
  for (let y = 0; y < HAVEN_H; y++) {
    for (let x = 0; x < HAVEN_W; x++) {
      assert.equal(alpha(back, x, y), 255, "the city has no holes");
      // Over POST 7 the wall is broken lower, with razor wire in the gap.
      const wire = x >= 481 && x <= 528 && y < 64;
      if (y >= 58 && !wire) {
        assert.equal(alpha(front, x, y), 255, "the wall is solid");
      } else if (y >= 58 && y < 64) {
        wireOpen += alpha(front, x, y) === 0 ? 1 : 0;
      } else if (x > 140 && x < 520 && alpha(front, x, y) === 0) open++;
    }
  }
  assert.ok(open > 380 * 58 * 0.95, "the city shows over the wall");
  assert.ok(wireOpen > 48 * 6 * 0.2, "and between the wire's coils");
  // The gate stands in front of the city.
  for (const [x, y] of [
    [30, 45],
    [60, 50],
    [85, 45],
  ]) {
    assert.equal(alpha(front, x, y), 255, `gate at ${x},${y}`);
  }
});
