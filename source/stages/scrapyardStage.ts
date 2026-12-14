/**
 * The scrapyard overpass: the first arrival at the scrapyard. A
 * corporation has dug in up here and is besieging the yard below; once the
 * siege is over (SIEGE_OVER_FLAG) its props go and the deck opens up to
 * the parapet, an ordinary stage.
 *
 * A little over two screens wide, panning. The brush walks in at the
 * deck's broken left end, and that end takes him back to the map. The
 * art is the image generator's painting, in two states (see
 * tools/scrapyard/dither_generated.py); scrapyardLayout was measured on it.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Stage, StageTransition } from "../Stage";
import type { ActionType } from "../CommandPanel";
import type { BattleLayout } from "../effects/siegeBattle";
import type { NPCData } from "../NPC";
import type { InteractiveObjectData } from "../InteractiveObject";
import type { OverlayAssetDefinition } from "../StageOverlayAssets";
import {
  AFTER,
  AFTER_FLOOR,
  AFTER_OBSTACLES,
  BATTLE,
  CRANE_CAB,
  FLOOR_BOTTOM,
  FLOOR_TOP,
  PARAPET,
  RAMP,
  rectPolygon,
  SCRAPYARD_H,
  SCRAPYARD_PIXEL,
  SCRAPYARD_TOP,
  SCRAPYARD_W,
  SIEGE,
  SIEGE_FLOOR,
  SIEGE_OBSTACLES,
  SIEGE_OVER_FLAG,
  SPOTS,
  TROOPS,
  YARD,
  type Rect,
} from "./scrapyardLayout.ts";
import { PLACE_SPOTS } from "./overworldLayout.ts";
import { MAP_PLACES, OVERWORLD_STAGE_ID } from "./overworldStage.ts";

export { SIEGE_OVER_FLAG };

export const SCRAPYARD_STAGE_ID = "scrapyard-overpass";

export const SCRAPYARD_OBJECTS = {
  rampOut: "scrapyard-ramp-out",
  yard: "scrapyard-yard",
  sandbags: "scrapyard-sandbags",
  tent: "scrapyard-tent",
  mast: "scrapyard-mast",
  mortar: "scrapyard-mortar",
  crates: "scrapyard-crates",
  dronePad: "scrapyard-drone-pad",
  craneCab: "scrapyard-crane-cab",
  /** The same cab once the siege is over and its chains are off. */
  craneCabAfter: "scrapyard-crane-cab-after",
  parapet: "scrapyard-parapet",
  mastStump: "scrapyard-mast-stump",
  sandbagPile: "scrapyard-sandbag-pile",
} as const;
const O = SCRAPYARD_OBJECTS;

interface Thing {
  id: string;
  name: string;
  rect: Rect;
  description: string;
  spot: { x: number; y: number };
  defaultAction?: ActionType;
  /** Only during the siege, or only after it. */
  when?: "siege" | "after";
}

/**
 * The stage's things, back to front: where they overlap, the later one
 * gets the click.
 */
const THINGS: Thing[] = [
  {
    id: O.yard,
    name: "scrapyard",
    rect: YARD,
    description: "The scrapyard below",
    spot: SPOTS.yardSiege,
  },
  {
    id: O.parapet,
    name: "parapet",
    rect: PARAPET,
    description: "The overpass parapet",
    spot: SPOTS.lookout,
    when: "after",
  },
  {
    id: O.craneCab,
    name: "crane cab",
    rect: CRANE_CAB,
    description: "A crane cab over the yard",
    spot: SPOTS.craneSiege,
    when: "siege",
  },
  {
    id: O.craneCabAfter,
    name: "crane cab",
    rect: CRANE_CAB,
    description: "The crane cab: the way down",
    spot: SPOTS.craneAfter,
    when: "after",
  },
  {
    id: O.sandbags,
    name: "sandbags",
    rect: SIEGE.sandbags,
    description: "A wall of sandbags",
    spot: SPOTS.sandbags,
    when: "siege",
  },
  {
    id: O.crates,
    name: "supply crates",
    rect: SIEGE.crates,
    description: "Supply crates",
    spot: SPOTS.crates,
    when: "siege",
  },
  {
    id: O.tent,
    name: "command tent",
    rect: SIEGE.tent,
    description: "The command tent",
    spot: SPOTS.tent,
    when: "siege",
  },
  {
    id: O.sandbagPile,
    name: "sandbags",
    rect: AFTER.sandbagPile,
    description: "A pile of leftover sandbags",
    spot: SPOTS.sandbagPile,
    when: "after",
  },
  {
    id: O.dronePad,
    name: "drone pad",
    rect: SIEGE.dronePad,
    description: "A drone landing pad",
    spot: SPOTS.dronePad,
    when: "siege",
  },
  {
    id: O.mortar,
    name: "mortar",
    rect: SIEGE.mortar,
    description: "A heavy mortar",
    spot: SPOTS.mortar,
    when: "siege",
  },
  {
    id: O.mast,
    name: "relay mast",
    rect: SIEGE.mast,
    description: "A targeting relay mast",
    spot: SPOTS.mast,
    when: "siege",
  },
  {
    id: O.mastStump,
    name: "mast stump",
    rect: AFTER.mastStump,
    description: "What's left of the relay mast",
    spot: SPOTS.mast,
    when: "after",
  },
  {
    id: O.rampOut,
    name: "way down",
    rect: RAMP,
    description: "The way back down to the road",
    spot: SPOTS.rampOut,
    defaultAction: "walk",
  },
];

function thingObject(t: Thing): InteractiveObjectData {
  return {
    id: t.id,
    name: t.name,
    position: { x: t.rect.x0, y: t.rect.y0 },
    width: t.rect.x1 - t.rect.x0,
    height: t.rect.y1 - t.rect.y0,
    description: t.description,
    defaultAction: t.defaultAction ?? "look",
    polygon: rectPolygon(t.rect),
    requiresFlag: t.when === "after" ? SIEGE_OVER_FLAG : undefined,
    goneWithFlag: t.when === "siege" ? SIEGE_OVER_FLAG : undefined,
  };
}

/** The battle, from where the troops stand. */
export const SCRAPYARD_BATTLE: BattleLayout = {
  muzzles: TROOPS.troopers.map(({ x, y }) => ({
    x: x + BATTLE.muzzle.dx,
    y: y + BATTLE.muzzle.dy,
  })),
  mortar: BATTLE.mortar,
  targets: BATTLE.targets,
  nests: BATTLE.nests,
  hits: BATTLE.hits.map((x) => ({ x, y: BATTLE.parapetY })),
  near: BATTLE.near,
};

type Trooper = Pick<NPCData, "description" | "dialogues" | "ambientLines">;

const TROOPERS: Trooper[] = [
  {
    description:
      "A soldier in slate armour, firing over the sandbags. Very focused. Not accurate, but focused.",
    dialogues: [
      "Get down! ...Or don't. You're not on my list.",
      "A delivery? In there? We've been trying to get in there since Tuesday.",
      "We're looking for a man. Big past, they said. You seen a man with a big past?",
      "I don't pick the targets. I just miss them.",
    ],
    ambientLines: [
      "Suppressing! Suppressing! ...Is it suppressed?",
      "Did they just throw a tyre?",
    ],
  },
  {
    description:
      "Another soldier, with a tally scratched into the armour. It's a tally of tyres.",
    dialogues: [
      "Stand behind something. Not behind me. I'm what they're aiming at.",
      "They say they don't know who we're talking about. That's exactly what people say when they know.",
      "You need a signature? Mate, I need a new kneecap. We all need things.",
    ],
    ambientLines: ["Tyre!", "Reloading! ...It's a laser. Why am I reloading?"],
  },
  {
    description:
      "A soldier leaning on the sandbags between shots. The armour looks new. So does the soldier.",
    dialogues: [
      "First siege. It's louder than the training video.",
      "Nobody told me they'd shoot back. It wasn't in the onboarding.",
      "If you see him, don't approach him. That's all I know. Nobody's said what he looks like.",
    ],
    ambientLines: ["I think I hit a fridge.", "Is it always this long?"],
  },
];

/** The corporation's people, here until the siege is over. */
export const SCRAPYARD_NPCS: NPCData[] = [
  ...TROOPERS.map(
    (t, i): NPCData => ({
      ...t,
      id: `scrapyard-trooper-${i + 1}`,
      name: "trooper",
      position: { ...TROOPS.troopers[i] },
      defaultAction: "talk",
      spriteType: "siegeTrooper",
      facingDirection: "up",
      interactionPoint: {
        x: TROOPS.troopers[i].x - 64,
        y: TROOPS.troopers[i].y + 14,
      },
      goneWithFlag: SIEGE_OVER_FLAG,
    }),
  ),
  {
    id: "scrapyard-gunner",
    name: "mortar gunner",
    position: { ...TROOPS.gunner },
    description:
      "Scorched armour, standing far too close to the mortar. Says 'what?' a lot.",
    dialogues: [
      "WHAT?",
      "A PARCEL? NO, IT'S A MORTAR!",
      "SPEAK UP! I'VE BEEN STANDING NEXT TO THIS SINCE TUESDAY!",
    ],
    ambientLines: ["FIRING!", "DID IT GO OFF?"],
    defaultAction: "talk",
    spriteType: "siegeGunner",
    facingDirection: "right",
    interactionPoint: { x: TROOPS.gunner.x - 70, y: TROOPS.gunner.y + 4 },
    goneWithFlag: SIEGE_OVER_FLAG,
  },
  {
    id: "scrapyard-commander",
    name: "commander",
    position: { ...TROOPS.commander },
    description:
      "The one in charge. You can tell by the beret, and by how far back from the sandbags it is.",
    dialogues: [
      "This is an active siege, son. Deliveries are round the back. There is no back. Come back later.",
      "We're after one man. He grew up in that heap, and he'll be hiding in it now.",
      "They claim they haven't seen him. Four days, and not one of them has cracked. Remarkable discipline.",
      "You'll get your signature when I get my man. Now stand somewhere less in the way.",
    ],
    ambientLines: [
      "Hold the line! Not that line. The other line.",
      "I want him found by lunch.",
    ],
    defaultAction: "talk",
    spriteType: "siegeCommander",
    facingDirection: "left",
    interactionPoint: { x: TROOPS.commander.x - 72, y: TROOPS.commander.y + 4 },
    goneWithFlag: SIEGE_OVER_FLAG,
  },
];

export function createScrapyardStage(): Stage {
  return {
    id: SCRAPYARD_STAGE_ID,
    name: "The Scrapyard Overpass",
    backgroundAssetKey: "scrapyard-overpass",
    backgroundWidth: SCRAPYARD_W,
    backgroundHeight: SCRAPYARD_H,
    walkableArea: SIEGE_FLOOR,
    obstacles: SIEGE_OBSTACLES,
    floorWhen: {
      flag: SIEGE_OVER_FLAG,
      walkableArea: AFTER_FLOOR,
      obstacles: AFTER_OBSTACLES,
    },
    objects: THINGS.map(thingObject),
    npcs: SCRAPYARD_NPCS,
    battle: {
      layout: SCRAPYARD_BATTLE,
      pixel: SCRAPYARD_PIXEL,
      goneWithFlag: SIEGE_OVER_FLAG,
    },
    characterStartPosition: SPOTS.arrival,
    interactionPoints: new Map(THINGS.map((t) => [t.id, { ...t.spot }])),
    perspectiveScale: {
      // Side-on: a little smaller at the back of the deck.
      minY: FLOOR_TOP.after,
      maxY: FLOOR_BOTTOM,
      minScale: 1,
      maxScale: 1.2,
    },
    perspectiveMovement: { yMovementFactor: 0.6 },
  };
}

/**
 * Once the siege is over, the after painting covers the siege painting
 * (the stage's background) whole: the two line up exactly.
 */
export const SCRAPYARD_OVERLAYS: OverlayAssetDefinition[] = [
  {
    id: "scrapyard-after",
    objectId: "scrapyard-after",
    stageName: SCRAPYARD_STAGE_ID,
    assetKey: "scrapyard-after",
    position: { x: 0, y: SCRAPYARD_TOP + SCRAPYARD_H }, // anchored bottom-left
    width: SCRAPYARD_W,
    height: SCRAPYARD_H,
    zIndexType: "background",
    visible: true,
    assetType: "png",
    pngPath: "./assets/scrapyard-after.png",
    fitToSize: true, // 591x192 art pixels, drawn 4x like the background
    requiresFlag: SIEGE_OVER_FLAG,
  },
];

/** In at the deck's left end from the road; that end leads back to the map. */
export const SCRAPYARD_TRANSITIONS: StageTransition[] = [
  {
    fromStageId: OVERWORLD_STAGE_ID,
    toStageId: SCRAPYARD_STAGE_ID,
    triggerObjectId: MAP_PLACES.scrapyard,
    targetPosition: SPOTS.arrival,
    targetFacing: "right",
    walkInFrom: SPOTS.walkInFrom,
  },
  {
    fromStageId: SCRAPYARD_STAGE_ID,
    toStageId: OVERWORLD_STAGE_ID,
    triggerObjectId: O.rampOut,
    targetPosition: PLACE_SPOTS.scrapyard,
    targetFacing: "down",
  },
];

/** What the brush says about the overpass's things, per action. */
export const SCRAPYARD_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [O.rampOut]: {
    look: "Back down to the road. Quieter down there. Fewer explosions per minute.",
  },
  [O.yard]: {
    look: "The scrapyard. Rust as far as the eye can see, and somewhere in it, the people waiting for this parcel. They seem busy.",
  },
  [O.sandbags]: {
    look: "Sandbags, piled along the edge. The people behind them don't want to be seen. I respect that.",
    get: "I'm not taking a sandbag from people with guns. Even I have limits.",
  },
  [O.tent]: {
    look: "A command tent, very corporate. Even the camouflage has a logo on it.",
    open: "Someone in there is in charge. I'll knock. Well, I'll flap.",
  },
  [O.mast]: {
    look: "A tall relay mast, pointing at the yard. Little lights blink up its side, like it's thinking about something.",
    use: "It's very tall, and I'm very not.",
  },
  [O.mortar]: {
    look: "A big gun pointed over the edge. The barrel's still warm. I can feel it from here.",
    use: "I'd rather not fire anything at the people I'm delivering to. Bad for tips.",
  },
  [O.crates]: {
    look: "Supply crates, stencilled PROPERTY OF... something. Someone's scratched the name off.",
    open: "Nailed shut. Corporations don't trust anyone, even their own crates.",
  },
  [O.dronePad]: {
    look: "A landing pad for drones. Empty. The lights are on, waiting for someone to come home.",
  },
  [O.craneCab]: {
    look: "A crane cab, hanging off the end of the overpass. It goes down into the yard. Somebody has chained it shut, and they meant it.",
    use: "Chained up. Nobody's going down while the shooting's on.",
  },
  [O.craneCabAfter]: {
    look: "The crane cab. The chains are off now. That's the way down into the yard.",
    use: "The controls are dead. Someone will have to power it from below.",
  },
  [O.parapet]: {
    look: "Now it's quiet, you can see the whole yard from up here. Rust, smoke, and somewhere down there, a delivery address.",
  },
  [O.mastStump]: {
    look: "All that's left of the relay mast. It was very tall. Now it's very short.",
  },
  [O.sandbagPile]: {
    look: "A pile of sandbags nobody wanted to carry home.",
    get: "They're heavy, and I'm carrying a parcel that clinks.",
  },
};
