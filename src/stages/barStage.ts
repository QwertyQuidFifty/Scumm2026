/**
 * Jake's Bar: a side-on room wider than the screen that scrolls to follow
 * the player. Entered from the bar door on the street.
 *
 * Click areas come from the shared layout, so they match the background
 * (public/assets/bar.png: a repainted image put on the game's pixel grid
 * with dithering by tools/bar/dither_generated.py).
 */
import type { Stage } from "../Stage";
import type { InteractiveObjectData } from "../InteractiveObject";
import type { ActionType } from "../CommandPanel";
import {
  BAR_H,
  BAR_LAYOUT,
  BAR_PIXEL,
  BAR_W,
  artRectPolygon,
  artRowBottom,
  type ArtRect,
} from "./barLayout.ts";
import { DRYER_SOCKET_ID, SOCKET_AT } from "../scenes/courier.ts";
import type { Stop } from "../navigation/rounds.ts";

export const BAR_STAGE_ID = "bar";

/** Characters stand in front of the stools, on the front floorboards. */
export const BAR_FLOOR_TOP = artRowBottom(BAR_LAYOUT.stoolBaseY) + 20;
export const BAR_FLOOR_BOTTOM = 792;

/** Where you arrive from the street, in front of the exit door. */
/**
 * Where Jake stands: behind the counter between the two lamps, his feet
 * hidden by it (the counter walk-behind's depth line is y=596), head and
 * shoulders above the counter top.
 */
export const JAKE_BEHIND_BAR = { x: 620, y: 560 };

/**
 * Jake's spots along the counter: under the left lamp, his usual place by
 * the sign, and towards the regular. Mostly he faces the room; now and then
 * he turns to the back shelves. Sideways only while walking.
 */
const JAKE_FACINGS: Stop["facings"] = ["down", "down", "up"];
export const JAKE_ROUNDS: Stop[] = [
  { x: 440, y: JAKE_BEHIND_BAR.y, facings: JAKE_FACINGS },
  { ...JAKE_BEHIND_BAR, facings: JAKE_FACINGS },
  { x: 790, y: JAKE_BEHIND_BAR.y, facings: JAKE_FACINGS },
];

/**
 * Where the regular sits: on the sixth stool, right of Jake and left of the
 * till. y puts the hips on the painted seat and the boots on its footrest
 * (the sprite is drawn at the bar's smallest scale), just in front of the
 * counter's depth line.
 */
export const REGULAR_ON_STOOL = { x: 858, y: 598 };

/** Standing to the right of the jukebox, facing it. */
export const HEAVY_AT_JUKEBOX = { x: 1225, y: BAR_FLOOR_TOP + 8 };

export const BAR_ARRIVAL = {
  x: Math.round(
    ((BAR_LAYOUT.entrance.x0 + BAR_LAYOUT.entrance.x1 + 1) / 2) * BAR_PIXEL,
  ),
  y: BAR_FLOOR_TOP + 16,
};

function artObject(
  id: string,
  name: string,
  rect: ArtRect,
  description: string,
  defaultAction: ActionType,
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

/** The spot on the floor in front of an art rectangle. */
function infront(rect: ArtRect): { x: number; y: number } {
  return {
    x: Math.round(((rect.x0 + rect.x1 + 1) / 2) * BAR_PIXEL),
    y: BAR_FLOOR_TOP + 12,
  };
}

const L = BAR_LAYOUT;

/** Sound captions from behind the restroom door. */
export const RESTROOM_SOUNDS = [
  "*FLUSH*",
  "*off-key humming*",
  "*the tap runs... and runs... and runs*",
  "*the hand dryer roars, then beeps twice*",
  '*muttering: "come on, come on..."*',
  "*knock on the pipes: tap... tap-tap*",
];

export function createBarStage(): Stage {
  return {
    id: BAR_STAGE_ID,
    name: "Jake's Bar",
    backgroundAssetKey: "bar",
    backgroundWidth: BAR_W * BAR_PIXEL, // 1708: wider than the screen
    backgroundHeight: BAR_H * BAR_PIXEL,
    walkableArea: [
      { x: 16, y: BAR_FLOOR_TOP },
      { x: BAR_W * BAR_PIXEL - 16, y: BAR_FLOOR_TOP },
      { x: BAR_W * BAR_PIXEL - 16, y: BAR_FLOOR_BOTTOM },
      { x: 16, y: BAR_FLOOR_BOTTOM },
    ],
    objects: [
      artObject(
        "bar-exit",
        "door to the street",
        L.entrance,
        "The door back out to the street",
        "walk",
      ),
      artObject("bar-window", "window", L.window, "A rainy window", "look"),
      artObject(
        "jakes-sign",
        "neon sign",
        L.sign,
        "JAKE'S, in pink neon",
        "look",
      ),
      artObject("back-bar", "bottles", L.backBar, "Shelves of bottles", "look"),
      artObject("bar-counter", "bar counter", L.counter, "The bar", "look"),
      artObject("jukebox", "jukebox", L.jukebox, "An old jukebox", "use"),
      artObject(
        "big-window",
        "window",
        L.bigWindow,
        "A big window onto the city",
        "look",
      ),
      artObject("booths", "booths", L.booths, "Empty booths", "look"),
      artObject(
        "restroom-door",
        "restroom door",
        L.restroom,
        "The restroom",
        "open",
      ),
      {
        id: DRYER_SOCKET_ID,
        name: "service port",
        position: { x: SOCKET_AT.x - 6, y: SOCKET_AT.y - 6 },
        width: 36,
        height: 52,
        description: "The restroom's service port",
        defaultAction: "use",
      },
    ],
    characterStartPosition: BAR_ARRIVAL,
    interactionPoints: new Map([
      ["bar-exit", { x: BAR_ARRIVAL.x, y: BAR_ARRIVAL.y }],
      ["bar-window", infront(L.window)],
      ["jakes-sign", infront(L.sign)],
      ["back-bar", infront(L.backBar)],
      ["bar-counter", infront(L.counter)],
      ["jukebox", infront(L.jukebox)],
      ["big-window", infront(L.bigWindow)],
      ["booths", infront(L.booths)],
      ["restroom-door", infront(L.restroom)],
      [DRYER_SOCKET_ID, { x: SOCKET_AT.x + 4, y: BAR_FLOOR_TOP + 12 }],
    ]),
    perspectiveScale: {
      // A side-on room: a little smaller at the back of the floor.
      minY: BAR_FLOOR_TOP,
      maxY: BAR_FLOOR_BOTTOM,
      minScale: 232 / 144,
      maxScale: 262 / 144,
    },
    perspectiveMovement: { yMovementFactor: 0.6 },
    npcs: [
      {
        id: "bartender",
        name: "Jake",
        unknownName: "bartender",
        position: { ...JAKE_BEHIND_BAR },
        description:
          "A gruff bartender with cybernetic implants. He's seen it all.",
        dialogues: [
          "What'll it be?",
          "This city's going to hell.",
          "Keep your credits ready.",
        ],
        ambientLines: [
          "*polishes a glass that was already clean*",
          "Last orders are whenever I say they are.",
          "Somebody tell the guy in the restroom I can hear him singing.",
          "*the cyber eye whirs as it refocuses*",
          "Haven recruiters were in again. Left a pamphlet. Makes a decent coaster.",
          "If a Noob comes in asking for a smoothskin, you never saw me.",
        ],
        defaultAction: "talk",
        spriteType: "bartender",
        facingDirection: "down",
        rounds: JAKE_ROUNDS,
        // On the floor in front of the counter, facing him across it.
        interactionPoint: { x: JAKE_BEHIND_BAR.x, y: BAR_FLOOR_TOP + 12 },
      },
      {
        // Scenery with opinions: never turns round.
        id: "stool-regular",
        name: "armoured regular",
        position: { ...REGULAR_ON_STOOL },
        description:
          "The back of someone in heavy plate. The stool is doing its best.",
        dialogues: [
          "I'd turn round, but the neck servo's jammed. Since March.",
          "Don't need to look, smoothskin. My helmet says you're mostly water.",
          "First reboot's free. It's the rest of them that get you.",
          "No, the armour doesn't come off. It's load-bearing.",
        ],
        ambientLines: [
          "*tries to drink through the helmet. Again*",
          "*a vent on their back hisses*",
          "Same again, Jake. And a longer straw.",
        ],
        defaultAction: "talk",
        spriteType: "stoolRegular",
        facingDirection: "up",
        seated: true,
        interactionPoint: { x: REGULAR_ON_STOOL.x - 70, y: BAR_FLOOR_TOP + 12 },
      },
      {
        // Waiting for the jukebox to be fixed.
        id: "jukebox-heavy",
        name: "heavy",
        position: { ...HEAVY_AT_JUKEBOX },
        description:
          "A full combat suit, sealed from boots to visor. It's tapping one foot.",
        dialogues: [
          "I have selected track B7. I have been waiting for nine days.",
          "Kicking voids the warranty. I am considering it.",
          "You are fresh out of the lab. You still have your own knees. Cherish them.",
          "I am ninety-four percent suit. The other six percent likes jazz.",
        ],
        ambientLines: [
          "*breathes heavily through the filter*",
          "*a knee joint hisses*",
          "B7. Play B7.",
        ],
        defaultAction: "talk",
        spriteType: "heavy",
        facingDirection: "left",
        interactionPoint: {
          x: HEAVY_AT_JUKEBOX.x + 120,
          y: HEAVY_AT_JUKEBOX.y + 8,
        },
      },
    ],
    ambientSources: [
      {
        // Someone's been in the restroom a long time.
        id: "restroom-door",
        position: {
          x: Math.round(((L.restroom.x0 + L.restroom.x1 + 1) / 2) * BAR_PIXEL),
          y: artRowBottom(L.restroom.y0) - 66, // above the WC sign
        },
        color: 0x9ad0ff,
        lines: RESTROOM_SOUNDS,
      },
    ],
  };
}

/** What the player says about the bar's things, per action. */
export const BAR_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  "bar-exit": {
    look: "The door's wedged open. Rain and neon drift in from the street.",
    open: "It's already open. Someone wedged it, and I'm not arguing.",
    use: "It's wedged open. I can just walk through.",
  },
  "bar-window": {
    look: "Rain, neon and more rain. Typical Tuesday.",
    open: "It's painted shut. Probably for the best.",
  },
  "jakes-sign": {
    look: "JAKE'S. Short, pink and to the point.",
    get: "It's bolted to the wall, and it's very hot.",
  },
  "back-bar": {
    look: "More bottles than I could name. Half of them glow.",
    get: "Jake would notice. Jake notices everything.",
  },
  "bar-counter": {
    look: "Polished, sticky and lit from underneath.",
    use: "Jake's right there. I should talk to him if I want a drink.",
  },
  jukebox: {
    look: "A real jukebox. Vinyl and everything.",
    use: "It's out of order. The sign says 'kicking voids warranty'.",
  },
  "big-window": {
    look: "The whole city is out there, blinking at me.",
    open: "It doesn't open. Nothing in this city opens.",
  },
  booths: {
    look: "Red vinyl booths. Somebody carved initials into the table.",
  },
  "restroom-door": {
    look: "The restroom. Someone's in there, by the sound of it. Has been for a while.",
    open: "Locked. There's a muffled 'OCCUPIED!' from inside.",
    use: "I'm not barging in. Maybe I could just talk to them.",
  },
};
