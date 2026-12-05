import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PASSERS_BY,
  PassersBy,
  alphaAt,
  laneXAt,
  scaleAt,
  type PasserBy,
  type StreetPath,
} from "../src/navigation/passersby.ts";
import { seededRandom } from "../src/IdleAnimation.ts";
import { PASSERS_BY, PASSER_BY_TYPES } from "../src/passersByLines.ts";
import { CHARACTER_DESIGNS } from "../src/sprites/designs.ts";

const PATH: StreetPath = {
  far: { x: 477, y: 597 },
  frontY: 740,
  lanes: { minX: 200, maxX: 570 },
  exitY: 1040,
  perspective: {
    minY: 600,
    maxY: 740,
    minScale: 50 / 144,
    maxScale: 236 / 144,
  },
};
const SCREEN_HEIGHT = 808;
const PANEL_LEFT = 1024;

/** A street's worth of one person walking alone. */
function walkOne(seed: number, player?: { x: number; y: number }) {
  const street = new PassersBy(PATH, PASSER_BY_TYPES, seededRandom(seed));
  let guard = 0;
  while (!street.people.length && guard++ < 10000) street.update(33, true);
  const person = street.people[0];
  const track: PasserBy[] = [];
  while (street.people.includes(person) && guard++ < 20000) {
    track.push({ ...person, position: { ...person.position } });
    street.update(33, false, player);
  }
  return track;
}

test("people walk the whole street one way and then are gone", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const track = walkOne(seed);
    const first = track[0].position.y;
    const last = track[track.length - 1].position.y;
    const [from, to] =
      track[0].heading === "near" ? [first, last] : [last, first];
    assert.ok(from < PATH.far.y + 3 && to > PATH.exitY - 8, `${from} ${to}`);
    for (let i = 1; i < track.length; i++)
      assert.equal(
        track[i].position.y > track[i - 1].position.y,
        track[0].heading === "near",
      );
    const seconds = (track.length * 33) / 1000;
    assert.ok(seconds > 8 && seconds < 40, `${seconds}s`);
  }
});

test("both directions happen", () => {
  const headings = new Set(
    Array.from({ length: 20 }, (_, i) => walkOne(i + 1)[0].heading),
  );
  assert.equal(headings.size, 2);
});

test("they fade away at the far end, with no sudden jumps", () => {
  assert.equal(alphaAt(PATH, PATH.far.y), 0);
  assert.equal(alphaAt(PATH, 620), 1);
  for (let y = PATH.far.y; y < PATH.exitY; y++) {
    const growth = scaleAt(PATH, y + 1) - scaleAt(PATH, y);
    assert.ok(growth >= 0 && growth < 0.03, `at ${y}: ${growth}`);
  }
});

test("they are the player's size wherever the player can stand", () => {
  const { minY, maxY, minScale, maxScale } = PATH.perspective;
  for (let y = 610; y <= PATH.frontY; y += 5) {
    const t = Math.min(1, (y - minY) / (maxY - minY));
    const player = minScale + t * (maxScale - minScale);
    assert.ok(Math.abs(scaleAt(PATH, y) - player) < 1e-9, `at ${y}`);
  }
});

test("at the near end they leave the screen, head and all", () => {
  const top = PATH.exitY - scaleAt(PATH, PATH.exitY) * 144 * (44 / 48);
  assert.ok(top > SCREEN_HEIGHT - 30, `head at ${top}`);
});

test("lanes never reach the verb panel while anyone is on screen", () => {
  const x = laneXAt(PATH, PATH.lanes.maxX, PATH.exitY);
  assert.ok(x + (scaleAt(PATH, PATH.exitY) * 96) / 2 < PANEL_LEFT);
});

test("they step around a player standing in the way", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const lane = walkOne(seed)[0].laneX;
    const player = { x: laneXAt(PATH, lane, 700), y: 700 };
    const nearest = walkOne(seed, player)
      .filter((p) => Math.abs(p.position.y - player.y) < 6)
      .map((p) => Math.abs(p.position.x - player.x));
    assert.ok(
      Math.min(...nearest) > 45,
      `seed ${seed}: ${Math.min(...nearest)}`,
    );
  }
});

test("never more than two at once, and none set out when they shouldn't", () => {
  const street = new PassersBy(PATH, PASSER_BY_TYPES, seededRandom(7));
  let most = 0;
  for (let i = 0; i < 40000; i++) {
    street.update(33, true);
    most = Math.max(most, street.people.length);
  }
  assert.ok(most >= 1 && most <= MAX_PASSERS_BY);
  street.reset(false);
  for (let i = 0; i < 5000; i++) street.update(33, false);
  assert.equal(street.people.length, 0);
});

test("arriving, someone may be part-way along; without prewarm nobody is", () => {
  const street = new PassersBy(PATH, PASSER_BY_TYPES, seededRandom(3));
  let found = 0;
  for (let i = 0; i < 50; i++) {
    street.reset(true);
    found += street.people.length;
    street.reset(false);
    assert.equal(street.people.length, 0);
  }
  assert.ok(found > 10 && found < 50);
});

test("every kind has a design, a name, a description and brush-offs", () => {
  for (const type of PASSER_BY_TYPES) {
    assert.ok(type in CHARACTER_DESIGNS, type);
    const text = PASSERS_BY[type];
    assert.ok(text.name && text.description && text.brushOffs.length >= 2);
  }
});
