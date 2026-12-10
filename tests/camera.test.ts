import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Camera,
  centredOn,
  clampScroll,
  maxScroll,
} from "../src/navigation/camera.ts";

const VIEW = 1024;

test("a one-screen stage never scrolls", () => {
  const camera = new Camera({ viewWidth: VIEW }, VIEW);
  assert.equal(camera.scrolls(), false);
  assert.equal(camera.follow(900, 1), 0);
  assert.equal(maxScroll(VIEW, VIEW), 0);
});

test("scrolling stops at both ends of the room", () => {
  assert.equal(clampScroll(-50, 2048, VIEW), 0);
  assert.equal(clampScroll(5000, 2048, VIEW), 1024);
  assert.equal(centredOn(100, 2048, VIEW), 0);
  assert.equal(centredOn(2000, 2048, VIEW), 1024);
  assert.equal(centredOn(1024, 2048, VIEW), 512);
});

test("entering a stage jumps straight to the player", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2048, 1500);
  assert.equal(camera.x, 988);
});

test("walking in the middle of the screen doesn't move the view", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2048, 1024); // view 512..1536
  for (const x of [1000, 1100, 1024 - 100]) {
    assert.equal(camera.follow(x, 0.1), 512);
  }
});

/** Walk the player from `from` to `to` at 180 px/s, updating at 30 fps. */
function walk(camera: Camera, from: number, to: number, after = 3) {
  const step = (Math.sign(to - from) * 180) / 30;
  const scrolls: number[] = [];
  let x = from;
  while (Math.abs(to - x) > Math.abs(step)) {
    x += step;
    scrolls.push(camera.follow(x, 1 / 30));
  }
  for (let i = 0; i < after * 30; i++) scrolls.push(camera.follow(to, 1 / 30));
  return scrolls;
}

test("leaving the middle pans ahead, opening up the room in front", () => {
  const camera = new Camera({ viewWidth: VIEW, deadZone: 0.15, lead: 0.25 });
  camera.reset(3072, 1024); // a three-screen room; view 512..1536
  walk(camera, 1024, 1250);
  // One pan of well over a third of a screen, leaving most of the screen
  // ahead of the player: it was set to put them a quarter of the way in at
  // the moment they left the middle, and they have walked on a little.
  assert.ok(camera.x - 512 > VIEW * 0.35, `panned ${camera.x - 512}`);
  assert.ok(1250 - camera.x < VIEW * 0.4, `player at ${1250 - camera.x}`);
});

test("in a two-screen room the pan goes all the way to the far end", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2048, 300); // at the left end
  walk(camera, 300, 900); // leaves the middle at 666: pans to put them at 256
  walk(camera, 900, 1300); // and again: the far end
  assert.equal(camera.x, 1024);
  // And back again.
  walk(camera, 1300, 1500);
  assert.equal(camera.x, 1024, "walking right on the right screen keeps it");
  walk(camera, 1500, 1000); // leaves the middle going left: pans back
  walk(camera, 1000, 700);
  assert.equal(camera.x, 0);
});

test("standing still after a pan doesn't pan back", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(3072, 1024);
  walk(camera, 1024, 1250, 5);
  const settled = camera.x;
  for (let i = 0; i < 60; i++) camera.follow(1250, 1 / 30);
  assert.equal(camera.x, settled);
});

test("a pan is smooth: no jumps, and never past the room's ends", () => {
  const camera = new Camera({ viewWidth: VIEW, maxSpeed: 700 });
  camera.reset(2048, 300);
  const scrolls = walk(camera, 300, 900);
  let previous = 0;
  for (const x of scrolls) {
    assert.ok(x >= previous - 1e-9, "only pans one way");
    assert.ok(x - previous <= 700 / 30 + 1e-6, "no faster than maxSpeed");
    assert.ok(x >= 0 && x <= 1024);
    previous = x;
  }
});

test("the player stays on screen during a pan", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2048, 300);
  let player = 300;
  for (let i = 0; i < 200; i++) {
    player = Math.min(1900, player + 6);
    const x = camera.follow(player, 1 / 30);
    assert.ok(player - x > 0 && player - x < VIEW, `player at ${player - x}`);
  }
});

test("the same time passed gives the same scroll at any frame rate", () => {
  const a = new Camera({ viewWidth: VIEW });
  const b = new Camera({ viewWidth: VIEW });
  a.reset(2048, 1024);
  b.reset(2048, 1024);
  // Both see the player step right out of the band, then stand still.
  a.follow(1300, 0.1);
  b.follow(1300, 1 / 60);
  for (let i = 0; i < 9; i++) a.follow(1300, 0.1);
  for (let i = 0; i < 59; i++) b.follow(1300, 1 / 60);
  assert.ok(Math.abs(a.x - b.x) < 1, `${a.x} vs ${b.x}`);
});

test("screen and world positions convert both ways", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2048, 2048); // scrolled fully right
  assert.equal(camera.toWorld(10), 1034);
  assert.equal(camera.toScreen(1034), 10);
});

test("a stage can set its own pan edge: walking right pans only near the edge", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2252, 400, { right: 0.88 }); // view 0..1024
  walk(camera, 400, 880); // past the usual band, short of the edge
  assert.equal(camera.x, 0, "still holding");
  walk(camera, 880, 930); // past 0.88 of the screen
  assert.ok(camera.x > 300, `panned to ${camera.x}`);
});

test("a stage's own right edge leaves panning left as usual", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(3072, 1536, { right: 0.9 }); // view 1024..2048
  walk(camera, 1536, 1300); // left past the usual band
  assert.ok(camera.x < 1024, `panned to ${camera.x}`);
});

test("the next stage without edges gets the usual middle band back", () => {
  const camera = new Camera({ viewWidth: VIEW });
  camera.reset(2252, 400, { right: 0.88 });
  camera.reset(2048, 400);
  walk(camera, 400, 750);
  assert.ok(camera.x > 0, "the usual band pans at 0.65");
});
