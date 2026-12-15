import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readPng } from "./pngPixels.ts";
import { NavMesh, pointInPolygon } from "../src/navigation/pathfinding.ts";
import { backdropDrift, stagePictures } from "../src/stages/stageBackground.ts";
import { stageFloor } from "../src/stages/stageFloor.ts";
import { unlockedObjects } from "../src/stages/lockedObjects.ts";
import { presentNPCs } from "../src/npcPresence.ts";
import {
  battleAt,
  lob,
  pathIsClear,
  planBattle,
} from "../src/effects/siegeBattle.ts";
import { CHARACTER_DESIGNS } from "../src/sprites/designs.ts";
import {
  createScrapyardStage,
  SCRAPYARD_BATTLE,
  SCRAPYARD_OBJECTS as O,
  SCRAPYARD_RESPONSES,
  SCRAPYARD_STAGE_ID,
  SCRAPYARD_TRANSITIONS,
  SIEGE_OVER_FLAG,
} from "../src/stages/scrapyardStage.ts";
import {
  AFTER_OBSTACLES,
  BATTLE,
  CRANE_CAB,
  DECK_END_X,
  PARAPET,
  SCRAPYARD_W,
  SIEGE,
  SPEEDS,
  SPOTS,
} from "../src/stages/scrapyardLayout.ts";
import {
  MAP_PLACES,
  OVERWORLD_STAGE_ID,
} from "../src/stages/overworldStage.ts";

/** Width and height from a PNG's header. */
function pngSize(file: string): [number, number] {
  const png = readFileSync(file);
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

/** The visible game area beside the verbs. */
const VIEW_W = 1024;

const stage = createScrapyardStage();
const siegeOn = (): boolean => false;
const siegeOver = (key: string) => key === SIEGE_OVER_FLAG;

const meshFor = (has: (key: string) => boolean) => {
  const floor = stageFloor(stage, has);
  return new NavMesh({
    walkable: floor.walkableArea,
    obstacles: floor.obstacles,
  });
};
const mid = (r: { x0: number; y0: number; x1: number; y1: number }) => ({
  x: (r.x0 + r.x1) / 2,
  y: (r.y0 + r.y1) / 2,
});

test("a stage's floor switches with its flag", () => {
  const plain = { walkableArea: [{ x: 0, y: 0 }] };
  assert.deepEqual(stageFloor(plain, siegeOver).obstacles, []);
  assert.equal(stageFloor(stage, siegeOn).walkableArea, stage.walkableArea);
  assert.equal(
    stageFloor(stage, siegeOver).walkableArea,
    stage.floorWhen!.walkableArea,
  );
});

test("objects leave with a flag as well as arrive with one", () => {
  const objects = [
    { id: "a", goneWithFlag: "f" },
    { id: "b", requiresFlag: "f" },
  ];
  const ids = (has: (k: string) => boolean) =>
    // Only the flag fields matter here.
    unlockedObjects(objects as never, has).map((o) => o.id);
  assert.deepEqual(
    ids(() => false),
    ["a"],
  );
  assert.deepEqual(
    ids(() => true),
    ["b"],
  );
});

test("the map's scrapyard leads up the ramp, and the ramp leads back", () => {
  const there = SCRAPYARD_TRANSITIONS.find(
    (t) => t.triggerObjectId === MAP_PLACES.scrapyard,
  );
  assert.equal(there?.fromStageId, OVERWORLD_STAGE_ID);
  assert.equal(there?.toStageId, SCRAPYARD_STAGE_ID);
  assert.ok(there!.walkInFrom!.x < 0, "walks in from off the left edge");
  const back = SCRAPYARD_TRANSITIONS.find(
    (t) => t.triggerObjectId === O.rampOut,
  );
  assert.equal(back?.toStageId, OVERWORLD_STAGE_ID);
  const map = readFileSync("src/stages/overworldStage.ts", "utf8");
  assert.match(
    map,
    /id: MAP_PLACES\.scrapyard,[\s\S]*?requiresFlag: DELIVERY_JOB_FLAG/,
  );
});

test("during the siege the deck stops at the sandbags and props block", () => {
  const mesh = meshFor(siegeOn);
  assert.ok(mesh.isWalkable(SPOTS.arrival));
  assert.ok(!mesh.isOnFloor(mid(PARAPET)), "can't reach the parapet");
  assert.ok(!mesh.isOnFloor(mid(SIEGE.sandbags)), "nor behind the sandbags");
  assert.ok(!mesh.isOnFloor(mid(CRANE_CAB)), "nor the cab");
  assert.ok(!mesh.isOnFloor({ x: DECK_END_X + 20, y: 680 }), "nor the crane");
  for (const r of [
    SIEGE.tentFootprint,
    SIEGE.mastFootprint,
    SIEGE.mortarFootprint,
    SIEGE.cratesFootprint,
  ]) {
    assert.ok(!mesh.isWalkable(mid(r)), `blocked at ${JSON.stringify(r)}`);
  }
  assert.ok(mesh.isWalkable(mid(SIEGE.dronePad)), "the pad is flat");
  // He walks in front of the props, never through or behind them.
  const route = mesh.findPath(SPOTS.arrival, SPOTS.dronePad);
  assert.ok(route, "a way past the tent");
  for (const obstacle of stage.obstacles!) {
    assert.ok(
      route.every((p) => !pointInPolygon(p, obstacle)),
      "the route keeps out of the props",
    );
  }
  for (const r of [SIEGE.mortarFootprint, SIEGE.tentFootprint]) {
    assert.ok(!mesh.isWalkable({ x: mid(r).x, y: r.y0 + 4 }), "not behind");
  }
});

test("after the siege the deck reaches the parapet with leftovers in the way", () => {
  const mesh = meshFor(siegeOver);
  assert.ok(mesh.isWalkable(SPOTS.lookout));
  assert.ok(mesh.isWalkable(SPOTS.craneAfter));
  assert.ok(mesh.isWalkable(mid(SIEGE.mortarFootprint)), "the mortar's gone");
  assert.ok(mesh.isWalkable({ x: 800, y: 616 }), "up to the parapet");
  for (const r of AFTER_OBSTACLES) {
    const { x, y } = mid({ x0: r[0].x, y0: r[0].y, x1: r[2].x, y1: r[2].y });
    assert.ok(!mesh.isWalkable({ x, y }), `blocked at (${x}, ${y})`);
  }
});

test("every stand spot is on the floor while its thing is there", () => {
  for (const has of [siegeOn, siegeOver]) {
    const mesh = meshFor(has);
    for (const o of unlockedObjects(stage.objects, has)) {
      const p = stage.interactionPoints!.get(o.id)!;
      assert.ok(p, `${o.id} has a stand spot`);
      assert.ok(mesh.isWalkable(p), `${o.id} at (${p.x}, ${p.y})`);
    }
  }
});

test("the siege's things and art go, and the aftermath's come", () => {
  const ids = (has: (k: string) => boolean) =>
    unlockedObjects(stage.objects, has).map((o) => o.id);
  const during = ids(siegeOn);
  const after = ids(siegeOver);
  for (const id of [
    O.tent,
    O.mast,
    O.mortar,
    O.crates,
    O.dronePad,
    O.sandbags,
  ]) {
    assert.ok(during.includes(id) && !after.includes(id), id);
  }
  for (const id of [O.parapet, O.mastStump, O.sandbagPile, O.craneCabAfter]) {
    assert.ok(!during.includes(id) && after.includes(id), id);
  }
  assert.ok(during.includes(O.craneCab) && !after.includes(O.craneCab));
});

test("everything on the overpass has something to say", () => {
  for (const o of stage.objects) {
    assert.ok(SCRAPYARD_RESPONSES[o.id]?.look, `${o.id} can be looked at`);
  }
});

test("each state has an overpass, a yard and a skyline, drawn 4x", () => {
  assert.equal(SCRAPYARD_W, 591 * 4);
  assert.equal(stage.backgroundWidth, SCRAPYARD_W);
  const during = stagePictures(stage, siegeOn);
  const after = stagePictures(stage, siegeOver);
  assert.equal(during.assetKey, "scrapyard-overpass");
  assert.equal(after.assetKey, "scrapyard-after");
  const assets = readFileSync("src/AssetManager.ts", "utf8");
  for (const { assetKey, backdrops } of [during, after]) {
    assert.equal(backdrops.length, 2);
    for (const name of [assetKey, ...backdrops.map((b) => b.assetKey)]) {
      assert.deepEqual(pngSize(`public/assets/${name}.png`), [591, 192]);
      assert.ok(assets.includes(`"${name}"`), `${name} is loaded`);
    }
  }
  assert.match(
    readFileSync("src/StageManager.ts", "utf8"),
    /createScrapyardStage\(\)/,
  );
});

test("the further off, the slower it pans", () => {
  for (const has of [siegeOn, siegeOver]) {
    const [skyline, yard] = stagePictures(stage, has).backdrops;
    assert.ok(skyline.speed < yard.speed && yard.speed < 1);
  }
  assert.equal(backdropDrift(0, 0.5), 0, "lined up at the left end");
  assert.equal(backdropDrift(1000, 0.85), 150);
  assert.equal(backdropDrift(1000, 1), 0);
  assert.equal(stage.battle!.speed, SPEEDS.yard, "fought on the yard");
  const plain = stagePictures({ backgroundAssetKey: "bar" }, siegeOver);
  assert.deepEqual(plain, { assetKey: "bar", backdrops: [] });
});

test("no gap shows through anywhere the view can pan to", () => {
  for (const has of [siegeOn, siegeOver]) {
    const { assetKey, backdrops } = stagePictures(stage, has);
    const load = (n: string) => readPng(`public/assets/${n}.png`);
    const near = load(assetKey);
    const far = backdrops.map((b) => ({ ...b, png: load(b.assetKey) }));
    const solid = (p: typeof near, x: number, y: number) =>
      x >= 0 && x < p.width && p.pixels[(y * p.width + x) * 4 + 3] === 255;
    for (let scroll = 0; scroll <= SCRAPYARD_W - VIEW_W; scroll += 20) {
      for (let y = 0; y < near.height; y += 1) {
        for (let sx = 0; sx < VIEW_W; sx += 12) {
          const x = scroll + sx;
          const covered =
            solid(near, Math.floor(x / 4), y) ||
            far.some(({ png, speed }) =>
              solid(png, Math.floor((x - backdropDrift(scroll, speed)) / 4), y),
            );
          if (!covered) assert.fail(`gap at (${x}, ${y * 4}), pan ${scroll}`);
        }
      }
    }
  }
});

test("the game uses the flag-switched floor and overlays", () => {
  const game = readFileSync("src/Game.ts", "utf8");
  assert.ok(!/setWalkableArea\((currentStage|result\.stage)\./.test(game));
  assert.match(game, /stageFloor\(stage, this\.hasFlag\)/);
  assert.match(
    readFileSync("src/StageManager.ts", "utf8"),
    /presentNPCs\(\s*StageOverlayAssets\.getStageOverlayAssets/,
  );
});

test("the siege's people stand clear of the props and leave with it", () => {
  const mesh = meshFor(siegeOn);
  assert.equal(presentNPCs(stage.npcs, siegeOn).length, 5);
  assert.equal(presentNPCs(stage.npcs, siegeOver).length, 0);
  for (const npc of stage.npcs) {
    assert.ok(mesh.isWalkable(npc.position), `${npc.id} stands on the deck`);
    assert.ok(mesh.isWalkable(npc.interactionPoint!), `${npc.id} is reachable`);
    assert.ok(npc.description && npc.dialogues!.length >= 3, npc.id);
    assert.ok(CHARACTER_DESIGNS[npc.spriteType!], `${npc.id} has a look`);
  }
});

test("everyone in the battle has something to fire at", () => {
  const plan = planBattle(SCRAPYARD_BATTLE);
  const { muzzles, nests } = SCRAPYARD_BATTLE;
  assert.equal(plan.shooters.length, muzzles.length + nests.length);
  for (const lane of [...plan.shooters, plan.mortar]) {
    assert.ok(
      lane.targets.length >= 2,
      `from (${lane.from.x}, ${lane.from.y})`,
    );
  }
  assert.ok(plan.throwers.length > 0);
});

test("over ten minutes, all sorts goes off and nothing crosses the near things", () => {
  const plan = planBattle(SCRAPYARD_BATTLE);
  const seen = new Set<string>();
  const inNear = (p: { x: number; y: number }) =>
    BATTLE.near.some(
      (r) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1,
    );
  let quiet = 0;
  for (let t = 0; t < 600_000; t += 100) {
    const now = battleAt(plan, t);
    for (const b of now.bolts) {
      seen.add(`${b.side} bolt`);
      assert.ok(pathIsClear(b.from, b.to, BATTLE.near));
    }
    for (const kind of ["shells", "tyres", "blasts", "sparks"] as const) {
      for (const { at } of now[kind]) {
        seen.add(kind);
        assert.ok(!inNear(at), `${kind} at (${at.x}, ${at.y})`);
      }
    }
    if (!Object.values(now).some((list) => list.length)) quiet++;
  }
  assert.deepEqual(
    [...seen].sort(),
    ["blasts", "shells", "sparks", "troops bolt", "tyres", "yard bolt"].sort(),
  );
  assert.ok(quiet / 6000 < 0.1, "mostly something going on");
});

test("tyres drop behind the wall, then go off there", () => {
  const plan = planBattle(SCRAPYARD_BATTLE);
  const { edgeY } = SCRAPYARD_BATTLE;
  let landed = 0;
  let blasts = 0;
  let flying: { x: number; y: number }[] = [];
  let waiting: { x: number; t: number }[] = [];
  const going = new Set<number>();
  for (let t = 0; t < 120_000; t += 20) {
    const now = battleAt(plan, t);
    const tyres = now.tyres.map((b) => b.at);
    for (const was of flying) {
      if (tyres.some((p) => Math.hypot(p.x - was.x, p.y - was.y) < 40))
        continue;
      assert.ok(was.y > edgeY, "out of sight when it lands");
      landed++;
      waiting.push({ x: was.x, t });
    }
    flying = tyres;
    const rising = now.blasts.filter((b) => b.rising);
    for (const { at, seed } of rising) {
      if (going.has(seed)) continue;
      going.add(seed);
      blasts++;
      assert.equal(at.y, edgeY, "from the top of the wall");
      const tyre = waiting.find((w) => Math.abs(w.x - at.x) < 40);
      assert.ok(tyre, "where a tyre fell");
      assert.ok(t - tyre.t >= 300, "after a moment");
      waiting = waiting.filter((w) => w !== tyre);
    }
  }
  assert.ok(landed > 20);
  assert.ok(Math.abs(landed - blasts) <= 2, "every tyre goes off");
});

test("the yard's end of the fighting drifts with the yard", () => {
  const plan = planBattle(SCRAPYARD_BATTLE);
  for (let t = 0; t < 60_000; t += 100) {
    const still = battleAt(plan, t);
    const panned = battleAt(plan, t, 120);
    still.blasts.forEach((b, i) =>
      assert.equal(panned.blasts[i].at.x, b.at.x + (b.rising ? 0 : 120)),
    );
    still.bolts.forEach((b, i) => {
      const moved = panned.bolts[i];
      const yard = b.side === "yard" ? "from" : "to";
      const deck = b.side === "yard" ? "to" : "from";
      assert.equal(moved[yard].x, b[yard].x + 120);
      assert.equal(moved[deck].x, b[deck].x);
    });
  }
});

test("moving a trooper moves their fire", () => {
  const moved = planBattle({
    ...SCRAPYARD_BATTLE,
    muzzles: [{ x: 800, y: 540 }],
  });
  assert.deepEqual(moved.shooters[0].from, { x: 800, y: 540 });
  assert.deepEqual(lob({ x: 0, y: 0 }, { x: 10, y: 0 }, 1, 50), {
    x: 10,
    y: 0,
  });
});

test("the battle stops when the siege is over", () => {
  assert.equal(stage.battle!.goneWithFlag, SIEGE_OVER_FLAG);
  const manager = readFileSync("src/StageManager.ts", "utf8");
  assert.match(manager, /new SiegeBattleLayer\(/);
  assert.match(manager, /!this\.hasFlag\(battle\.goneWithFlag\)/);
});
