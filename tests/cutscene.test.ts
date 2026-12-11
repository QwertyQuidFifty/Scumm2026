import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cutscene,
  runCutscene,
  type CutsceneHost,
  type CutsceneScript,
} from "../src/cutscene/Cutscene.ts";
import { OPENING, OPENING_END, OPENING_SCENE } from "../src/OpeningSequence.ts";
import { CRYPTIC_DOOR_OVERLAY_ID } from "../src/overlays/crypticDoorway.ts";
import { VOUCHER_ITEM_ID } from "../src/items/voucher.ts";
import type { Position } from "../src/types";
import { walkInScene, walkInStart } from "../src/cutscene/walkIn.ts";
import { HAVEN_GATE_TRANSITIONS } from "../src/stages/havenGateStage.ts";
import {
  STREET_FAR_END,
  STREET_WALK_IN_TO,
} from "../src/stages/overworldStage.ts";

/** A game stand-in with a manual clock: records what the cutscene asks for. */
class FakeHost implements CutsceneHost {
  now = 0;
  log: string[] = [];
  locked = false;
  items = new Set<string>();
  overlays = new Set<string>();
  player: Position = { x: 0, y: 0 };
  facing = "down";
  private timers: { at: number; fn: () => void }[] = [];
  private walkEnds = 0;
  private npcWalkEnds = new Map<string, number>();

  setInputLocked(locked: boolean) {
    this.locked = locked;
    this.log.push(locked ? "lock" : "unlock");
  }
  after(ms: number, fn: () => void) {
    this.timers.push({ at: this.now + ms, fn });
  }
  readingTime(line: string) {
    return line.length * 10;
  }
  playerSay(line: string) {
    this.log.push(`player: ${line}`);
  }
  npcSay(npcId: string, line: string) {
    this.log.push(`${npcId}: ${line}`);
  }
  voiceSay(line: string, _ms: number, at: Position) {
    this.log.push(`voice@${at.x},${at.y}: ${line}`);
  }
  hideSpeech() {
    this.log.push("hide speech");
  }
  walkPlayer(path: Position[]) {
    this.log.push(`walk to ${path.map((p) => `${p.x},${p.y}`).join(" ")}`);
    this.walkEnds = this.now + 500;
    this.player = path[path.length - 1];
  }
  isPlayerMoving() {
    return this.now < this.walkEnds;
  }
  stopPlayer() {
    this.walkEnds = 0;
  }
  placePlayer(p: Position) {
    this.player = p;
    this.log.push(`place ${p.x},${p.y}`);
  }
  facePlayer(facing: string) {
    this.facing = facing;
    this.log.push(`face ${facing}`);
  }
  walkNpc(npcId: string, to: Position) {
    this.log.push(`${npcId} walks to ${to.x},${to.y}`);
    this.npcWalkEnds.set(npcId, this.now + 300);
  }
  isNpcMoving(npcId: string) {
    return this.now < (this.npcWalkEnds.get(npcId) ?? 0);
  }
  showOverlay(id: string) {
    this.overlays.add(id);
    this.log.push(`show ${id}`);
  }
  hideOverlay(id: string) {
    this.overlays.delete(id);
    this.log.push(`hide ${id}`);
  }
  flags = new Map<string, boolean | string | number>();
  setFlag(key: string, value: boolean | string | number) {
    this.flags.set(key, value);
    this.log.push(`flag ${key}=${value}`);
  }
  addItem(id: string) {
    if (this.items.has(id)) return;
    this.items.add(id);
    this.log.push(`receive ${id}`);
  }

  /** Let the clock run, firing timers and letting promises settle. */
  async advance(ms: number) {
    const end = this.now + ms;
    while (this.now < end) {
      await settle();
      const due = this.timers.filter((t) => t.at <= this.now);
      this.timers = this.timers.filter((t) => t.at > this.now);
      for (const t of due) t.fn();
      await settle();
      this.now += 10;
    }
    await settle();
  }
}

const settle = () => new Promise<void>((r) => setImmediate(r));

test("steps run in order, each waiting for the one before", async () => {
  const host = new FakeHost();
  const cut = new Cutscene(host);
  const done = (async () => {
    await cut.say("Hi");
    await cut.npcSay("jake", "What'll it be?");
    await cut.npcWalk("jake", { x: 1, y: 2 });
    await cut.voice("Psst", { x: 5, y: 6 }, 0x00ff00);
    await cut.walk([{ x: 3, y: 4 }]);
    cut.face("left");
    cut.show("door");
    cut.hide("door");
    cut.receive("key");
  })();
  await host.advance(20);
  assert.deepEqual(host.log, ["player: Hi"], "waits while Hi is read");
  await host.advance(5000);
  await done;
  assert.deepEqual(host.log, [
    "player: Hi",
    "jake: What'll it be?",
    "jake walks to 1,2",
    "voice@5,6: Psst",
    "walk to 3,4",
    "face left",
    "show door",
    "hide door",
    "receive key",
  ]);
});

test("a wait lasts its time, and a walk until arrival", async () => {
  const host = new FakeHost();
  const cut = new Cutscene(host);
  let waited = false;
  void cut.wait(100).then(() => (waited = true));
  await host.advance(80);
  assert.equal(waited, false);
  await host.advance(40);
  assert.equal(waited, true);

  let arrived = false;
  void cut.walk([{ x: 1, y: 1 }]).then(() => (arrived = true));
  await host.advance(400);
  assert.equal(arrived, false, "still walking");
  await host.advance(200);
  assert.equal(arrived, true);
});

test("skipping ends pending waits at once and makes later steps no-ops", async () => {
  const host = new FakeHost();
  const cut = new Cutscene(host);
  let finished = false;
  void (async () => {
    await cut.wait(10_000);
    await cut.say("never said");
    await cut.walk([{ x: 9, y: 9 }]);
    cut.show("door");
    cut.receive("key");
    finished = true;
  })();
  await host.advance(50);
  cut.skip();
  await host.advance(10);
  assert.equal(finished, true, "the script ran to the end straight away");
  assert.equal(cut.skipped, true);
  assert.deepEqual(host.log, ["hide speech"]);
});

const scene = (log: string[]): CutsceneScript => ({
  name: "test",
  async play(cut) {
    await cut.say("one");
    await cut.say("two");
  },
  end(_host, skipped) {
    log.push(skipped ? "end (skipped)" : "end");
  },
});

test("input is locked for the whole scene and the end state applied", async () => {
  const host = new FakeHost();
  const ends: string[] = [];
  let started: Cutscene | undefined;
  let over = false;
  const run = runCutscene(
    host,
    scene(ends),
    (c) => (started = c),
    () => (over = true),
  );
  await host.advance(10);
  assert.equal(host.locked, true);
  assert.ok(started);
  await host.advance(1000);
  await run;
  assert.equal(host.locked, false);
  assert.deepEqual(ends, ["end"]);
  assert.equal(over, true);
  assert.deepEqual(host.log, ["lock", "player: one", "player: two", "unlock"]);
});

test("a skipped scene still gets its end state, then unlocks", async () => {
  const host = new FakeHost();
  const ends: string[] = [];
  let cut: Cutscene | undefined;
  const run = runCutscene(host, scene(ends), (c) => (cut = c));
  await host.advance(10);
  cut!.skip();
  await run;
  assert.deepEqual(ends, ["end (skipped)"]);
  assert.equal(host.locked, false);
  assert.ok(!host.log.includes("player: two"));
});

test("the opening plays out: door, lines, voucher, walk, door shuts", async () => {
  const host = new FakeHost();
  const run = runCutscene(host, OPENING_SCENE);
  await host.advance(60_000);
  await run;
  const door = CRYPTIC_DOOR_OVERLAY_ID;
  const steps = host.log.filter((l) => l !== "lock" && l !== "unlock");
  assert.deepEqual(steps, [
    `show ${door}`,
    `place ${OPENING.doorway.x},${OPENING.doorway.y}`,
    "face left",
    `player: ${OPENING.whereLine}`,
    `receive ${VOUCHER_ITEM_ID}`,
    `voice@${OPENING.voiceAt.x},${OPENING.voiceAt.y}: ${OPENING.voiceLine}`,
    `walk to ${OPENING_END.x},${OPENING_END.y}`,
    "face right",
    `player: ${OPENING.butLine}`,
    `hide ${door}`,
    "face down",
    `hide ${door}`, // end: the door is shut either way
  ]);
  assert.ok(host.items.has(VOUCHER_ITEM_ID));
  assert.ok(!host.overlays.has(door));
  assert.deepEqual(host.player, OPENING_END);
  assert.equal(host.facing, "down");
});

test("skipping the opening leaves the same end state", async () => {
  const host = new FakeHost();
  let cut: Cutscene | undefined;
  const run = runCutscene(host, OPENING_SCENE, (c) => (cut = c));
  await host.advance(50); // still in the doorway
  cut!.skip();
  await run;
  assert.ok(host.items.has(VOUCHER_ITEM_ID), "voucher handed over");
  assert.ok(!host.overlays.has(CRYPTIC_DOOR_OVERLAY_ID), "door shut");
  assert.deepEqual(host.player, OPENING_END);
  assert.equal(host.facing, "down");
  assert.ok(!host.log.some((l) => l.startsWith("player:")), "no lines");
  assert.equal(host.locked, false);
});

test("walking into a room: walk the last steps, then stand and face the way in", async () => {
  const host = new FakeHost();
  const from = { x: 408, y: 880 };
  const to = { x: 408, y: 726 };
  const done = runCutscene(host, walkInScene(from, to, "up"));
  await host.advance(5000);
  await done;
  assert.deepEqual(host.log, [
    "lock",
    "place 408,880",
    "walk to 408,726",
    "place 408,726",
    "face up",
    "unlock",
  ]);
});

test("skipping a walk-in still leaves him where he belongs", async () => {
  const host = new FakeHost();
  let cut: Cutscene | undefined;
  const done = runCutscene(
    host,
    walkInScene({ x: 478, y: 618 }, { x: 478, y: 664 }, "down"),
    (c) => (cut = c),
  );
  await host.advance(10);
  cut!.skip();
  await host.advance(100);
  await done;
  assert.deepEqual(host.player, { x: 478, y: 664 });
  assert.equal(host.facing, "down");
});

test("a walk-in needs both a start and somewhere to walk to", () => {
  const p = { x: 1, y: 2 };
  assert.equal(walkInStart({ walkInFrom: p }), undefined);
  assert.equal(walkInStart({ targetPosition: p }), undefined);
  assert.deepEqual(walkInStart({ walkInFrom: p, targetPosition: p }), p);
});

test("arriving at the Haven gate, he walks up into the gap from below the screen", () => {
  for (const t of HAVEN_GATE_TRANSITIONS.filter((t) => t.walkInFrom)) {
    assert.equal(t.walkInFrom!.x, t.targetPosition!.x, "straight up");
    // Feet below the bottom of the picture (808), head still in view.
    assert.ok(t.walkInFrom!.y > 808 && t.walkInFrom!.y < 808 + 100);
    assert.ok(t.walkInFrom!.y - t.targetPosition!.y < 200, "a few steps");
  }
  assert.equal(HAVEN_GATE_TRANSITIONS.filter((t) => t.walkInFrom).length, 2);
});

test("back from the map, he walks in from the far end of the street", () => {
  assert.equal(STREET_WALK_IN_TO.x, STREET_FAR_END.x);
  const steps = STREET_WALK_IN_TO.y - STREET_FAR_END.y;
  assert.ok(steps > 20 && steps < 80, "a few steps towards the camera");
});
