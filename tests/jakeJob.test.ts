import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
  type CutsceneScript,
} from "../src/cutscene/Cutscene.ts";
import {
  DELIVERY_JOB_FLAG,
  DESTINATIONS,
  PARCELS,
  createParcelItem,
  parcelItemId,
} from "../src/items/parcels.ts";
import {
  JAKE_JOB_SCENE,
  jakeDeliveriesScene,
  remainingLine,
} from "../src/scenes/jakeJob.ts";
import {
  MAP_PLACES,
  TRAVEL_FLAG,
  createOverworldStage,
} from "../src/stages/overworldStage.ts";
import { unlockedObjects } from "../src/stages/lockedObjects.ts";
import { pointInPolygon } from "../src/navigation/pathfinding.ts";
import { RouteNetwork } from "../src/navigation/routes.ts";
import { ROUTES } from "../src/stages/overworldLayout.ts";

/** Plays a scene (or skips it) and reports what it changed. */
async function play(script: CutsceneScript, skip = false) {
  const flags = new Map<string, unknown>();
  const items: string[] = [];
  const said: string[] = [];
  const nothing = () => {};
  const host: CutsceneHost = {
    setInputLocked: nothing,
    after: (_ms, fn) => void setImmediate(fn),
    readingTime: () => 0,
    playerSay: (line) => said.push(line),
    npcSay: (_id, line) => said.push(line),
    voiceSay: (line) => said.push(line),
    hideSpeech: nothing,
    walkPlayer: nothing,
    isPlayerMoving: () => false,
    stopPlayer: nothing,
    placePlayer: nothing,
    facePlayer: nothing,
    walkNpc: nothing,
    isNpcMoving: () => false,
    showOverlay: nothing,
    hideOverlay: nothing,
    addItem: (id) => {
      if (!items.includes(id)) items.push(id);
    },
    removeItem: nothing,
    effect: nothing,
    setFlag: (key, value) => flags.set(key, value),
  };
  let cut: Cutscene | undefined;
  const run = runCutscene(host, script, (c) => (cut = c));
  if (skip) cut!.skip();
  await run;
  return { flags, items, said };
}

test("job: Jake hands over three parcels, and the road out opens", async () => {
  for (const skip of [false, true]) {
    const { flags, items, said } = await play(JAKE_JOB_SCENE, skip);
    assert.deepEqual(items, DESTINATIONS.map(parcelItemId));
    assert.equal(flags.get(DELIVERY_JOB_FLAG), true);
    assert.equal(flags.get(TRAVEL_FLAG), true);
    if (!skip) assert.ok(said.some((l) => /record/.test(l)));
  }
});

test("job: each parcel says where it goes", () => {
  const items = DESTINATIONS.map(createParcelItem);
  assert.equal(new Set(items.map((i) => i.id)).size, 3);
  assert.equal(new Set(DESTINATIONS.map((d) => PARCELS[d].label)).size, 3);
  for (const to of DESTINATIONS) {
    const item = createParcelItem(to);
    assert.ok(item.iconArt);
    assert.ok(item.name.includes(PARCELS[to].place.replace(/^the /, "")));
  }
});

test("job: Jake's reminder names exactly the parcels left", async () => {
  assert.match(
    remainingLine(["haven", "noobs", "scrapyard"]),
    /^All three, still\? The Haven gate, the Noob town and the scrapyard\./,
  );
  const two = remainingLine(["haven", "scrapyard"]);
  assert.match(two, /Haven gate/);
  assert.match(two, /scrapyard/);
  assert.doesNotMatch(two, /Noob/);
  assert.match(remainingLine(["noobs"]), /Just the Noob town/);
  assert.doesNotMatch(remainingLine([]), /Haven|Noob|scrapyard/);
  const { said, items } = await play(jakeDeliveriesScene(["noobs"]));
  assert.deepEqual(said, [remainingLine(["noobs"])]);
  assert.deepEqual(items, []);
});

test("job: the three drops are on the map only once the job is taken", () => {
  const stage = createOverworldStage();
  const ids = (job: boolean) =>
    unlockedObjects(stage.objects, (k) => job && k === DELIVERY_JOB_FLAG).map(
      (o) => o.id,
    );
  const places = Object.values(MAP_PLACES);
  for (const id of places) assert.ok(!ids(false).includes(id));
  for (const id of places) assert.ok(ids(true).includes(id));

  // Each one has a spot to walk to, on a street and on the map's floor.
  const net = new RouteNetwork(ROUTES);
  for (const id of places) {
    const spot = stage.interactionPoints!.get(id)!;
    const on = net.nearest(spot);
    assert.ok(Math.hypot(on.x - spot.x, on.y - spot.y) < 2, id);
    assert.ok(pointInPolygon(spot, stage.walkableArea), id);
  }
});
