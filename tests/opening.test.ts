import { test } from "node:test";
import assert from "node:assert/strict";
import { OPENING, OPENING_END } from "../src/OpeningSequence.ts";
import {
  buildCrypticDoorway,
  CRYPTIC_DOOR,
  CRYPTIC_DOOR_POLYGON,
  STREET_GRID,
} from "../src/overlays/crypticDoorway.ts";
import { NavMesh, pointInPolygon } from "../src/navigation/pathfinding.ts";

/** The street's walkable floor (StageManager's cyberpunk-street stage). */
const STREET_FLOOR = [
  { x: 0, y: 740 },
  { x: 3, y: 692 },
  { x: 387, y: 610 },
  { x: 568, y: 610 },
  { x: 836, y: 674 },
  { x: 836, y: 650 },
  { x: 950, y: 672 },
  { x: 950, y: 701 },
  { x: 976, y: 707 },
  { x: 1024, y: 740 },
];

const bottomAt = (x: number) => {
  const d = CRYPTIC_DOOR;
  const t = (x - d.left) / (d.right - d.left);
  return d.bottomLeft + (d.bottomRight - d.bottomLeft) * t;
};

test("the player starts in the cryptic doorway, feet on the step below it", () => {
  const { x, y } = OPENING.doorway;
  assert.ok(x > CRYPTIC_DOOR.left && x < CRYPTIC_DOOR.right);
  const below = y - bottomAt(x);
  assert.ok(below >= 0 && below <= 20, `feet ${below}px below the threshold`);
});

test("they step straight out to the left, onto the street", () => {
  let previous = OPENING.doorway;
  for (const p of OPENING.stepOut) {
    assert.ok(p.x < previous.x, "each step goes left");
    // Only sideways, so the perspective scaling doesn't change on the way out.
    assert.equal(p.y, OPENING.doorway.y, "no coming forward");
    previous = p;
  }
  const mesh = new NavMesh({ walkable: STREET_FLOOR, obstacles: [] });
  assert.ok(mesh.isWalkable(OPENING_END), "ends on the street");
  // Clear of the doorway before it shuts behind them.
  assert.ok(OPENING_END.x < CRYPTIC_DOOR.left);
  assert.ok(!pointInPolygon(OPENING_END, CRYPTIC_DOOR_POLYGON));
});

test("the opening dialogue: a cough, the voice's errand, a protest", () => {
  assert.equal(OPENING.whereLine, "*cough cough* Where..?");
  assert.match(OPENING.voiceLine, /^Don't worry 'bout that\./);
  assert.match(OPENING.voiceLine, /unit in the shop/);
  assert.equal(OPENING.butLine, "But...");
  // The voice is captioned over the doorway, in its own colour.
  assert.ok(
    OPENING.voiceAt.x > CRYPTIC_DOOR.left &&
      OPENING.voiceAt.x < CRYPTIC_DOOR.right,
  );
  assert.ok(OPENING.voiceAt.y < OPENING.doorway.y);
  assert.notEqual(OPENING.voiceColor, 0xffffff);
});

test("the pauses between lines are short", () => {
  const total =
    OPENING.inDoorwayMs +
    OPENING.turnBackAfterMs +
    OPENING.doorClosesAfterMs +
    OPENING.faceStreetAfterMs;
  assert.ok(total < 3000, `${total}ms of pauses`);
});

const art = buildCrypticDoorway();

test("the open door's pixels match the street background's", () => {
  // The background's blocks are about 6.22 x 6.32 of its 1536 x 1024
  // pixels, squeezed into 1024 x 768 game units.
  assert.ok(Math.abs(art.pixelSize - STREET_GRID.width) < 1e-9);
  assert.ok(Math.abs((art.pixelHeight ?? 0) - STREET_GRID.height) < 1e-9);
  assert.ok(Math.abs(STREET_GRID.width - (6.22 * 1024) / 1536) < 0.01);
  assert.ok(Math.abs(STREET_GRID.height - (6.32 * 768) / 1024) < 0.01);
  // The art starts on a grid line.
  const col = (art.x - STREET_GRID.x) / STREET_GRID.width;
  const row = (art.y - STREET_GRID.y) / STREET_GRID.height;
  assert.ok(Math.abs(col - Math.round(col)) < 1e-6, `column ${col}`);
  assert.ok(Math.abs(row - Math.round(row)) < 1e-6, `row ${row}`);
  // And covers the whole door.
  assert.ok(art.x <= CRYPTIC_DOOR.left);
  assert.ok(art.y <= Math.min(CRYPTIC_DOOR.topLeft, CRYPTIC_DOOR.topRight));
});

test("the open door fills its outline and is solid inside", () => {
  const PW = art.pixelSize;
  const PH = art.pixelHeight ?? PW;
  art.rows.forEach((row, r) => {
    [...row].forEach((key, c) => {
      const gx = art.x + c * PW + PW / 2;
      const gy = art.y + r * PH + PH / 2;
      const inside =
        gx >= CRYPTIC_DOOR.left &&
        gx <= CRYPTIC_DOOR.right &&
        pointInPolygon({ x: gx, y: gy }, CRYPTIC_DOOR_POLYGON);
      if (inside) {
        assert.notEqual(key, ".", `hole at (${gx}, ${gy})`);
        assert.equal(
          art.palette[key].alpha,
          1,
          `see-through at (${gx}, ${gy})`,
        );
      }
    });
  });
});

test("dust drifts out below the door, see-through", () => {
  const PW = art.pixelSize;
  const PH = art.pixelHeight ?? PW;
  let dust = 0;
  art.rows.forEach((row, r) => {
    [...row].forEach((key, c) => {
      const gx = art.x + c * PW + PW / 2;
      const gy = art.y + r * PH + PH / 2;
      if (gy > bottomAt(gx) && key !== ".") {
        dust++;
        assert.ok(art.palette[key].alpha < 1);
      }
    });
  });
  assert.ok(dust > 10, `${dust} dust pixels`);
});
