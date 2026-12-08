/**
 * The player's look with the cybernetics he picks up: the respirator worn
 * as a collar round his neck, its front piece rising toward the chin, and
 * the mini drone riding in his shirt pocket, just a small light showing.
 *
 * Builds a variant of PLAYER_DESIGN by editing its grids, so the gear
 * moves with every frame the compositor makes from it. No runtime
 * dependencies, so it can be checked in Node.
 */
import type { CharacterDesign } from "./compositor.ts";
import { PLAYER_DESIGN } from "./designs.ts";

export interface PlayerGear {
  respirator: boolean;
  drone: boolean;
}

export const NO_GEAR: PlayerGear = { respirator: false, drone: false };

/** A short key for a gear set, for caching sprites. */
export const gearKey = (g: PlayerGear): string =>
  `${g.respirator ? "R" : "-"}${g.drone ? "D" : "-"}`;

const GEAR_PALETTE = {
  M: 0xaab4c4, // respirator collar
  m: 0x5e6676, // collar shade
  F: 0x3a3f4c, // filter canister
  V: 0x45e6e6, // glowing vent (the coat's neon)
  D: 0x9dff6a, // drone light
  d: 0x4f9a3a, // its glow on the shirt
};

/**
 * Rows of the head grid: the mouth, the chin and the visible neck (the row
 * below it is hidden under the torso's outline). Talking frames open the
 * mouth down into the chin's middle, so nothing covers that.
 */
const MOUTH = 9;
const CHIN = 10;
const NECK = 11;

/** Replace characters of a row at the given columns. */
function paint(row: string, at: number, text: string): string {
  return row.slice(0, at) + text + row.slice(at + text.length);
}

/**
 * Widen a centred grid by `n` empty columns each side, so things can stick
 * out past the head without moving it.
 */
const pad = (rows: readonly string[], n: number): string[] =>
  rows.map((r) => ".".repeat(n) + r + ".".repeat(n));

/**
 * The respirator as a collar, like the item without its mouthpiece: a band
 * round the neck and a filter canister with glowing vents either side of
 * the jaw. The mouth and nose stay clear.
 */
function withRespirator(d: CharacterDesign): CharacterDesign {
  const front = pad(d.head.front, 2);
  const back = pad(d.head.back, 2);
  const side = [...d.head.side];
  // Front: canisters either side of the jaw, joined by the collar.
  front[MOUTH] = paint(paint(front[MOUTH], 1, "FF"), 13, "FF");
  front[CHIN] = paint(paint(front[CHIN], 1, "VFm"), 12, "mFV");
  front[NECK] = paint(front[NECK], 1, "FFmMMMMMMMMmFF");
  // Back: the same canisters, and the band behind the neck.
  back[MOUTH] = paint(paint(back[MOUTH], 1, "FF"), 13, "FF");
  back[CHIN] = paint(paint(back[CHIN], 1, "FFm"), 12, "mFF");
  back[NECK] = paint(back[NECK], 1, "FFmmmmmmmmmmFF");
  // Side (facing right): the near canister below the ear, and the collar
  // jutting forward under the chin.
  side[MOUTH] = paint(side[MOUTH], 3, "FF");
  side[CHIN] = paint(side[CHIN], 3, "VF");
  side[NECK] = paint(side[NECK], 3, "FFmMMMM");
  // Below the neck, the collar dips a little at the middle, over the coat.
  const neckwear = {
    y: d.head.y + NECK + 1,
    front: ["mMMMMMMm", "..mVVm.."],
    back: ["mMMMMMMm", "..mMMm.."],
    // Facing right: the dip under the chin, at the front of the neck.
    side: ["mMMMm", ".mVm."],
    sideX: d.torso.sideX + 3,
  };
  return { ...d, head: { ...d.head, front, side, back }, neckwear };
}

function withDrone(d: CharacterDesign): CharacterDesign {
  const front = [...d.torso.front];
  const side = [...d.torso.side];
  // Front: the light peeks out of the shirt pocket, glowing on the cloth.
  front[3] = paint(front[3], 5, "d");
  front[4] = paint(front[4], 5, "Dt");
  front[5] = paint(front[5], 5, "tt");
  // Side (facing right): the light on his chest.
  side[4] = paint(side[4], 8, "D");
  return { ...d, torso: { ...d.torso, front, side } };
}

/** The player's design wearing the given gear. */
export function playerDesignWith(gear: PlayerGear): CharacterDesign {
  let d: CharacterDesign = {
    ...PLAYER_DESIGN,
    palette: { ...PLAYER_DESIGN.palette, ...GEAR_PALETTE },
  };
  if (gear.respirator) d = withRespirator(d);
  if (gear.drone) d = withDrone(d);
  return d;
}
