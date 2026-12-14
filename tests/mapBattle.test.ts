import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mapBattleAt } from "../src/effects/mapBattle.ts";
import { createOverworldStage } from "../src/stages/overworldStage.ts";
import { createScrapyardStage } from "../src/stages/scrapyardStage.ts";
import {
  MAP_PIXEL,
  SCRAPYARD_AREA,
  SCRAPYARD_SIEGE,
} from "../src/stages/overworldLayout.ts";

const at = (t: number) => mapBattleAt(SCRAPYARD_SIEGE, t, MAP_PIXEL);
const a = SCRAPYARD_AREA;

test("the troops are round the lot, and the gang is in it", () => {
  const inside = (p: { x: number; y: number }) =>
    p.x > a.x0 && p.x < a.x1 && p.y > a.y0 && p.y < a.y1;
  assert.ok(SCRAPYARD_SIEGE.defenders.every(inside));
  assert.ok(SCRAPYARD_SIEGE.fires.every(inside));
  const { besiegers } = SCRAPYARD_SIEGE;
  assert.ok(
    besiegers.some((p) => p.y < a.y0),
    "north",
  );
  assert.ok(
    besiegers.some((p) => p.x > a.x1),
    "east",
  );
  assert.ok(
    besiegers.some((p) => p.x < a.x0),
    "west",
  );
  assert.ok(
    besiegers.some((p) => p.y >= a.y1),
    "south",
  );
});

test("the fighting keeps to the scrapyard and its streets", () => {
  const edge = 8 * MAP_PIXEL;
  for (let t = 0; t < 60_000; t += 66) {
    for (const d of at(t)) {
      assert.ok(Number.isInteger(d.x) && Number.isInteger(d.y));
      assert.ok(d.alpha >= 0 && d.alpha <= 1);
      if (d.smoke) continue;
      const x = d.x * MAP_PIXEL;
      const y = d.y * MAP_PIXEL;
      assert.ok(x > a.x0 - edge && x < a.x1 + edge, `x ${x} at ${t}`);
      assert.ok(y > a.y0 - edge && y < a.y1 + edge, `y ${y} at ${t}`);
    }
  }
});

test("there is always something burning, and it keeps changing", () => {
  const looks = new Set<string>();
  for (let t = 0; t < 20_000; t += 200) {
    assert.ok(at(t).length > 0);
    looks.add(JSON.stringify(at(t)));
  }
  assert.ok(looks.size > 90);
  assert.deepEqual(at(5000), at(5000), "the same time looks the same");
});

test("it ends on the map when it ends at the scrapyard", () => {
  const { mapBattle } = createOverworldStage();
  const { battle } = createScrapyardStage();
  assert.ok(mapBattle && battle);
  assert.equal(mapBattle.goneWithFlag, battle.goneWithFlag);
  assert.match(
    readFileSync("src/StageManager.ts", "utf8"),
    /mapBattle\.container\.visible = !over \|\| !this\.hasFlag\(over\)/,
  );
});
