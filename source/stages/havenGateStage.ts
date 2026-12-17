/**
 * The Haven gate: an outdoor scene a little over two screens wide that
 * scrolls with the player. Reached from the Haven gate on the map; the road
 * off the left edge leads back to it.
 *
 * Left, the official gate where everyone waits; then a long walk along
 * the Haven wall; then, at the far end, the shabby side gate where things
 * really get in and out.
 *
 * Click areas come from the shared layout, so they match the background
 * (public/assets/haven-gate.png, a repainted image put on the game's pixel
 * grid by tools/havenGate/dither_generated.py).
 */
import type { Stage, StageTransition } from "../Stage";
import type { InteractiveObjectData } from "../InteractiveObject";
import type { ActionType } from "../CommandPanel";
import { artRectPolygon, artRowBottom, type ArtRect } from "./barLayout.ts";
import {
  HAVEN_CITY_SPEED,
  HAVEN_FLOOR_Y,
  HAVEN_H,
  HAVEN_LAYOUT,
  HAVEN_PIXEL,
  HAVEN_W,
} from "./havenGateLayout.ts";
import { PLACE_SPOTS } from "./overworldLayout.ts";
import {
  MAP_HAVEN_TO_GATE_ID,
  MAP_PLACES,
  OVERWORLD_STAGE_ID,
} from "./overworldStage.ts";
import { HAVEN_NEWBIE_ID } from "../dialogues/havenNewbie.ts";
import type { NPCData } from "../NPC";
import { POST7_HUT_ID } from "../dialogues/post7Keeper.ts";

export const HAVEN_GATE_STAGE_ID = "haven-gate";

/** The way back to the map: the gap in the foreground fence. */
export const HAVEN_ROAD_OUT_ID = "haven-road-out";

/** People stand on the ground in front of the wall's footing. */
export const HAVEN_FLOOR_TOP = artRowBottom(HAVEN_FLOOR_Y + 1);
/** Below this the painting has rubble and a fence in the foreground. */
export const HAVEN_FLOOR_BOTTOM = artRowBottom(173);

/**
 * How far across the screen (0..1) the brush walks before the view pans
 * right: much nearer the edge than in other rooms.
 */
export const HAVEN_PAN_RIGHT_AT = 0.88;

/**
 * Coming in from the map: below the bottom of the screen in the gap, the
 * top half of him in view, walking up to the arrival spot.
 */
export const HAVEN_WALK_IN_FROM = { x: 408, y: 880 };

/** Where you arrive from the map: in the gap, facing the gate. */
export const HAVEN_ARRIVAL = { x: 408, y: HAVEN_FLOOR_BOTTOM - 10 };

const L = HAVEN_LAYOUT;

/** In front of the Intake booth, facing out. */
export const NEWBIE_AT = { x: 462, y: HAVEN_FLOOR_TOP + 14 };
/** Where the woman with the suitcase waits (it's painted beside her). */
export const TRAVELLER_AT = { x: 650, y: HAVEN_FLOOR_TOP + 82 };

/** The people at the official gate: the newbie, the guards, the waiting. */
export const HAVEN_GATE_NPCS: NPCData[] = [
  {
    id: HAVEN_NEWBIE_ID,
    name: "intake guard",
    position: { ...NEWBIE_AT },
    description:
      "A very new guard in a very white uniform. The cap is doing most of the work.",
    ambientLines: [
      "Safety is a choice!",
      "*straightens his cap. It slides back down*",
      "Next! ...Anyone? Next!",
      "Section one: the Haven is safe.",
    ],
    defaultAction: "talk",
    spriteType: "havenNewbie",
    facingDirection: "down",
    interactionPoint: { x: NEWBIE_AT.x - 64, y: NEWBIE_AT.y + 22 },
  },
  ...[118, 346].map(
    (x, i): NPCData => ({
      id: `haven-gate-guard-${i + 1}`,
      name: "gate guard",
      position: { x, y: HAVEN_FLOOR_TOP + 8 },
      description:
        "Haven armour, white and blank. They haven't moved since I got here.",
      dialogues: [
        "Intake is to your right.",
        "Keep moving.",
        "...",
        "Talk to Intake.",
      ],
      defaultAction: "talk",
      spriteType: "guard",
      facingDirection: "down",
      interactionPoint: {
        x: x + (i === 0 ? 90 : -90),
        y: HAVEN_FLOOR_TOP + 40,
      },
    }),
  ),
  {
    id: "haven-lifer",
    name: "old man in a blanket",
    position: { x: 560, y: HAVEN_FLOOR_TOP + 50 },
    description:
      "An old man in a blanket, holding a ticket so faded you can't read the number.",
    dialogues: [
      "Processing. Since March. They say I'm very close now.",
      "I had a number once. 4417. They're on 12 now. I think it went round.",
      "Don't take a number, son. The numbers take you.",
      "Opt in? I opted in so long ago I've forgotten what I was opting out of.",
    ],
    ambientLines: [
      "*shuffles a step forward. Shuffles back*",
      "Is it March again?",
    ],
    defaultAction: "talk",
    spriteType: "lifer",
    facingDirection: "right",
    interactionPoint: { x: 560 + 64, y: HAVEN_FLOOR_TOP + 50 },
  },
  {
    id: "haven-traveller",
    name: "woman with a suitcase",
    position: { ...TRAVELLER_AT },
    description:
      "A woman in a long coat, sitting guard over one suitcase. It looks like everything she owns.",
    dialogues: [
      "Everything I own is in this case. They'll scan it, they'll keep it, and I'll be safe. That's the deal.",
      "My sister went in two years ago. She sends a postcard every month. The same postcard.",
      "I sold my implants to pay the processing fee. Then they told me they'd have taken them anyway.",
      "If you're queuing, the back is over there. It's all back, really.",
    ],
    ambientLines: ["*checks the suitcase is still there*", "*sighs*"],
    defaultAction: "talk",
    spriteType: "traveller",
    facingDirection: "left",
    interactionPoint: { x: TRAVELLER_AT.x - 64, y: TRAVELLER_AT.y + 8 },
  },
  {
    id: "haven-trader",
    name: "truck driver",
    position: { x: 60, y: HAVEN_FLOOR_TOP + 44 },
    description:
      "The supply truck's driver, holding up a glowing permit like it might start working.",
    dialogues: [
      "Licensed supplier. Fully permitted. My permit expires every six hours, and the queue takes nine.",
      "I've renewed it four times standing here. The renewal office is inside.",
      "Know what's in the truck? Neither do I. It's sealed. I just drive it to the gate and wait.",
      "Delivery? From out here? Good luck, friend. Even the licensed stuff doesn't get in.",
    ],
    ambientLines: [
      "*the permit blinks amber*",
      "Come on, come on...",
      "*taps the permit. It goes red, then green*",
    ],
    defaultAction: "talk",
    spriteType: "trader",
    facingDirection: "right",
    interactionPoint: { x: 60 + 60, y: HAVEN_FLOOR_TOP + 50 },
  },
];

function artObject(
  id: string,
  name: string,
  rect: ArtRect,
  description: string,
  defaultAction: ActionType = "look",
): InteractiveObjectData {
  const polygon = artRectPolygon(rect);
  return {
    id,
    name,
    position: { x: polygon[0].x, y: polygon[0].y },
    width: polygon[1].x - polygon[0].x,
    height: polygon[2].y - polygon[0].y,
    description,
    defaultAction,
    polygon,
  };
}

/** The spot on the ground in front of an art rectangle. */
function infront(rect: ArtRect): { x: number; y: number } {
  return {
    x: Math.round(((rect.x0 + rect.x1 + 1) / 2) * HAVEN_PIXEL),
    y: HAVEN_FLOOR_TOP + 12,
  };
}

/** The things in the scene: id, name, layout rect, description. */
const THINGS: [string, string, ArtRect, string][] = [
  [
    "haven-truck",
    "armoured truck",
    L.truck,
    "A licensed supply truck, queuing",
  ],
  ["haven-sign", "sign", L.havenSign, "THE HAVEN. OPT IN. STAY SAFE."],
  [
    "haven-vehicle-gate",
    "vehicle gate",
    L.vehicleGate,
    "The Haven's vehicle gate",
  ],
  ["haven-turnstiles", "turnstiles", L.turnstiles, "Turnstiles in a cage"],
  ["haven-booth", "intake booth", L.booth, "The intake booth"],
  ["haven-towers", "towers", L.towers, "The Haven's towers"],
  ["haven-poster-left", "poster", L.posterLeft, "OPT IN. BE SAFE."],
  [
    "haven-searchlight",
    "watchtower",
    L.searchlight,
    "A watchtower with searchlights",
  ],
  ["haven-graffiti", "graffiti", L.graffiti, "OPT OUT, half scrubbed off"],
  ["haven-poster-right", "poster", L.posterRight, "WE CARE. OPT IN."],
  ["haven-puddle", "puddle", L.puddle, "A puddle"],
  ["haven-fire-drum", "fire drum", L.fireDrum, "A fire in an oil drum"],
  ["haven-tank-traps", "tank traps", L.tankTraps, "Rusty tank traps"],
  ["haven-side-door", "iron door", L.sideDoor, "A rusty door: POST 7"],
  ["haven-boom", "barrier", L.boom, "A red-and-white boom"],
  ["haven-hut", "sentry hut", L.hut, "A sentry hut with a lit window"],
  ["haven-floodlight", "floodlight", L.floodlight, "A sodium floodlight"],
];

/** The Haven's city, behind the wall. */
export const HAVEN_CITY = "haven-gate-city";

/**
 * Where he stands to talk to the hut: in front of the POST 7 door, to the
 * hut's left, so he turns right to face it.
 */
export const POST7_TALK_AT = {
  x: Math.round(((L.sideDoor.x0 + L.sideDoor.x1 + 1) / 2) * HAVEN_PIXEL),
  y: HAVEN_FLOOR_TOP + 12,
};

export function createHavenGateStage(): Stage {
  const width = HAVEN_W * HAVEN_PIXEL; // 2252: a little over two screens
  return {
    id: HAVEN_GATE_STAGE_ID,
    name: "The Haven Gate",
    backgroundAssetKey: "haven-gate",
    // The city over the wall is a long way off.
    backdrops: [{ assetKey: HAVEN_CITY, speed: HAVEN_CITY_SPEED }],
    // Whoever's on shift at POST 7, only ever a shadow.
    windowShadow: {
      window: L.hutWindow,
      pixel: HAVEN_PIXEL,
      objectId: POST7_HUT_ID,
    },
    backgroundWidth: width,
    backgroundHeight: HAVEN_H * HAVEN_PIXEL,
    // The fence and rubble in the bottom corners are in the foreground.
    walkableArea: [
      { x: 16, y: HAVEN_FLOOR_TOP },
      { x: width - 16, y: HAVEN_FLOOR_TOP },
      { x: width - 16, y: 660 },
      { x: width - 100, y: 690 },
      { x: width - 100, y: HAVEN_FLOOR_BOTTOM },
      { x: 140, y: HAVEN_FLOOR_BOTTOM },
      { x: 140, y: 650 },
      { x: 16, y: 620 },
    ],
    objects: [
      artObject(
        HAVEN_ROAD_OUT_ID,
        "gap in the fence",
        L.roadOut,
        "The way back out to the road",
        "walk",
      ),
      ...THINGS.map(([id, name, rect, description]) =>
        artObject(id, name, rect, description),
      ),
    ],
    npcs: HAVEN_GATE_NPCS,
    characterStartPosition: HAVEN_ARRIVAL,
    interactionPoints: new Map([
      [HAVEN_ROAD_OUT_ID, { x: 408, y: HAVEN_FLOOR_BOTTOM - 4 }],
      ...THINGS.map(
        ([id, , rect]) =>
          [id, infront(rect)] as [string, { x: number; y: number }],
      ),
      // Talk to the hut from in front of the POST 7 door, facing right.
      [POST7_HUT_ID, POST7_TALK_AT],
      // The puddle is on the ground: stand just above it.
      ["haven-puddle", { x: 356 * HAVEN_PIXEL, y: HAVEN_FLOOR_TOP + 44 }],
    ]),
    perspectiveScale: {
      // Side-on, like the bar: a little smaller at the back.
      minY: HAVEN_FLOOR_TOP,
      maxY: HAVEN_FLOOR_BOTTOM,
      // The painting's people are small: about turnstile height.
      minScale: 1,
      maxScale: 1.25,
    },
    perspectiveMovement: { yMovementFactor: 0.6 },
    // Pan right only when the brush is nearly at the screen's edge, behind
    // the pillar, so the way on to POST 7 stays hidden until then.
    cameraPanAt: { right: HAVEN_PAN_RIGHT_AT },
  };
}

/** Walking to the gate on the map comes here; the road out goes back. */
export const HAVEN_GATE_TRANSITIONS: StageTransition[] = [
  {
    fromStageId: OVERWORLD_STAGE_ID,
    toStageId: HAVEN_GATE_STAGE_ID,
    triggerObjectId: MAP_PLACES.havenGate,
    targetPosition: HAVEN_ARRIVAL,
    targetFacing: "up", // towards the gate
    walkInFrom: HAVEN_WALK_IN_FROM,
  },
  {
    // Clicking the Haven itself on the map, until its inside can be reached.
    fromStageId: OVERWORLD_STAGE_ID,
    toStageId: HAVEN_GATE_STAGE_ID,
    triggerObjectId: MAP_HAVEN_TO_GATE_ID,
    targetPosition: HAVEN_ARRIVAL,
    targetFacing: "up",
    walkInFrom: HAVEN_WALK_IN_FROM,
  },
  {
    fromStageId: HAVEN_GATE_STAGE_ID,
    toStageId: OVERWORLD_STAGE_ID,
    triggerObjectId: HAVEN_ROAD_OUT_ID,
    targetPosition: PLACE_SPOTS.havenGate,
    targetFacing: "down",
  },
];

/** What the player says about the Haven gate's things, per action. */
export const HAVEN_GATE_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [HAVEN_ROAD_OUT_ID]: {
    look: "A gap in the fence, back to the road and the Wilds. Someone cut it, and nobody's mended it. Says a lot.",
  },
  "haven-truck": {
    look: "An armoured supply truck, LICENSED in big letters. It's been queuing longer than me, and it has a permit.",
    open: "Armoured, locked and licensed. Three good reasons to leave it alone.",
  },
  "haven-sign": {
    look: "THE HAVEN. OPT IN. STAY SAFE. Lit up so bright you can read it from the Wilds. I think that's the point.",
  },
  "haven-vehicle-gate": {
    look: "A gate big enough to swallow a building. Red light. Nothing's moving, and from the look of things, nothing has for a while.",
    open: "It's three storeys of steel. I'm going to need a bigger hand.",
  },
  "haven-turnstiles": {
    look: "Turnstiles in a cage. One green light out of three, and nobody's going through that one either.",
    use: "It won't budge. Apparently you have to be somebody first.",
  },
  "haven-booth": {
    look: "INTAKE. As in people, going in. The window's so bright it hurts.",
    open: "There's a slot under the window for papers. I don't have papers. I have a parcel.",
  },
  "haven-towers": {
    look: "The Haven's towers. Every window lit, all night. Does anyone in there ever just turn the light off?",
  },
  "haven-poster-left": {
    look: "OPT IN. BE SAFE. A sunrise over a wall. They've drawn the gate open, which is optimistic.",
    get: "It's glued on with something industrial. They really want it to stay up.",
  },
  "haven-searchlight": {
    look: "A watchtower behind the wall, sweeping searchlights across the sky. For what? Nothing out here flies, unless you count the litter.",
  },
  "haven-graffiti": {
    look: "OPT OUT, sprayed in red and half scrubbed off. Somebody out here has opinions. Somebody in there has a scrubbing brush.",
  },
  "haven-poster-right": {
    look: "WE CARE. OPT IN. The smiley face has been watching me since I got here.",
    get: "I'm not peeling it. It might report me.",
  },
  "haven-puddle": {
    look: "The Haven, reflected in a puddle. Closest most people out here will ever get.",
  },
  "haven-fire-drum": {
    look: "A fire in an oil drum. Somebody's been keeping warm down this end for a long time.",
    use: "I'm warm enough, thanks. I'd like to keep my eyebrows.",
  },
  "haven-tank-traps": {
    look: "Steel hedgehogs, rusted solid. Built to stop tanks. These days they mostly stop litter.",
  },
  "haven-side-door": {
    look: "A rusty iron door with a hatch at eye level, open a crack. POST 7. No queue here at all, which is suspicious in a good way.",
    open: "Locked from the inside. The hatch is open a crack, though.",
  },
  "haven-boom": {
    look: "A red-and-white boom with a cardboard STOP sign. It's bent, like something drove through it. More than once.",
    open: "It's down, and it looks like it likes it that way.",
  },
  "haven-hut": {
    look: "A sentry hut made of corrugated sheet. There's a samovar in the window, a glass of tea going cold, and somebody's shadow.",
    open: "It's somebody's hut. I should at least knock first.",
  },
  "haven-floodlight": {
    look: "A sodium floodlight, the colour of weak tea. It hums.",
  },
};
