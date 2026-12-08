import { test } from "node:test";
import assert from "node:assert/strict";
import {
  runCutscene,
  type CutsceneHost,
  type CutsceneScript,
} from "../src/cutscene/Cutscene.ts";
import {
  LIGHTS_OUT_EFFECT,
  looverseScene,
  NUKE_KNOWN_FLAG,
  NUKE_LINES,
} from "../src/scenes/looverse.ts";
import { COURIER_AVATAR_ID } from "../src/scenes/courier.ts";
import { VR_LAYOUT } from "../src/stages/vrRestroomLayout.ts";
import {
  createVrRestroomStage,
  VR_OBJECTS,
} from "../src/stages/vrRestroomStage.ts";

async function play(script: CutsceneScript, skip = false) {
  const flags = new Map<string, unknown>();
  const effects: string[] = [];
  const said: { who: string; line: string }[] = [];
  const nothing = () => {};
  const host: CutsceneHost = {
    setInputLocked: nothing,
    after: (_ms, fn) => void setImmediate(fn),
    readingTime: () => 0,
    playerSay: (line) => said.push({ who: "player", line }),
    npcSay: (id, line) => said.push({ who: id, line }),
    voiceSay: (line) => said.push({ who: "voice", line }),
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
    addItem: nothing,
    removeItem: nothing,
    effect: (id) => effects.push(id),
    setFlag: (key, value) => flags.set(key, value),
  };
  const run = runCutscene(host, script, (cut) => skip && cut.skip());
  await run;
  return { flags, effects, said };
}

const none = () => undefined;
const knows = (key: string) => (key === NUKE_KNOWN_FLAG ? true : undefined);

test("each fitting does something, and the avatar reacts", async () => {
  const fittings = [
    VR_OBJECTS.lightSwitch,
    VR_OBJECTS.stallOne,
    VR_OBJECTS.dryer,
    VR_OBJECTS.freshener,
  ];
  for (const id of fittings) {
    const scene = looverseScene(id, "use", none);
    assert.ok(scene, id);
    const { said, flags } = await play(scene);
    assert.ok(said.length >= 2, id);
    assert.ok(
      said.some((s) => s.who === COURIER_AVATAR_ID),
      id,
    );
    assert.equal(flags.size, 0, `${id} doesn't touch the story`);
  }
  const lights = await play(
    looverseScene(VR_OBJECTS.lightSwitch, "use", none)!,
  );
  assert.deepEqual(lights.effects, [LIGHTS_OUT_EFFECT]);
});

test("other verbs on the fittings fall back to plain lines", () => {
  assert.equal(looverseScene(VR_OBJECTS.dryer, "look", none), undefined);
  assert.equal(looverseScene(VR_OBJECTS.stallTwo, "use", none), undefined);
  assert.equal(looverseScene(VR_OBJECTS.mirror, "use", none), undefined);
});

test("NUKE is refused for lack of admin rights, and warns what it does", async () => {
  for (const skip of [false, true]) {
    const scene = looverseScene(VR_OBJECTS.nuke, "use", none)!;
    const { said, flags } = await play(scene, skip);
    assert.equal(flags.get(NUKE_KNOWN_FLAG), true);
    if (skip) continue;
    const lines = said.map((s) => s.line).join(" ");
    assert.match(lines, /ADMIN/);
    assert.match(lines, /EVERYTHING IN IT/);
    assert.ok(said.some((s) => s.who === COURIER_AVATAR_ID));
  }
  const again = await play(looverseScene(VR_OBJECTS.nuke, "use", knows)!);
  assert.deepEqual(
    again.said.map((s) => s.line),
    [NUKE_LINES.again],
  );
});

test("looking at NUKE once is enough to know about it", async () => {
  const look = looverseScene(VR_OBJECTS.nuke, "look", none)!;
  const { flags, said } = await play(look);
  assert.equal(flags.get(NUKE_KNOWN_FLAG), true);
  assert.match(said[0].line, /STERILISES/);
  // After that, Look is the plain line again.
  assert.equal(looverseScene(VR_OBJECTS.nuke, "look", knows), undefined);
});

test("the controls are on the wall, clear of each other", () => {
  const stage = createVrRestroomStage();
  for (const id of [
    VR_OBJECTS.lightSwitch,
    VR_OBJECTS.freshener,
    VR_OBJECTS.nuke,
  ])
    assert.ok(
      stage.objects.some((o) => o.id === id),
      id,
    );
  const {
    lightSwitch,
    mirror,
    sinks,
    freshener,
    dryer,
    nuke,
    stallOne,
    logOut,
  } = VR_LAYOUT;
  assert.ok(logOut.x1 < lightSwitch.x0 && lightSwitch.x1 < sinks.x0);
  assert.ok(mirror.x1 < freshener.x0 && freshener.y1 < dryer.y0);
  assert.ok(sinks.x1 < dryer.x0 && dryer.x1 < nuke.x0 && nuke.x1 < stallOne.x0);
});
