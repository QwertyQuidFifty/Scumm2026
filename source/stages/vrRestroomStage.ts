/**
 * The LooV: the bar restroom's virtual instance, where facilities staff
 * walk about as avatars and operate the room from outside it. The player
 * gets in by plugging a neural coupler into the service port by the
 * restroom door: it talks to the chip he was tagged with. The courier is
 * in here too, as an avatar, holed up in front of stall two.
 *
 * A side-on room the width of the screen (public/assets/vr-restroom.png,
 * drawn by tools/vrRestroom/vrArt.ts). The LOG OUT door takes him back to
 * the bar, standing at the port.
 */
import type { Stage, StageTransition } from "../Stage";
import type { ActionType } from "../CommandPanel";
import type { InteractiveObjectData } from "../InteractiveObject";
import {
  VR_H,
  VR_LAYOUT as L,
  VR_PIXEL,
  VR_W,
  vrMidX,
  vrRectPolygon,
  vrRowBottom,
  VR_FLOOR_Y,
  type VrRect,
} from "./vrRestroomLayout.ts";
import { BAR_FLOOR_TOP, BAR_STAGE_ID } from "./barStage.ts";
import {
  COURIER_AVATAR_ID,
  DRYER_SOCKET_ID,
  SOCKET_AT,
} from "../scenes/courier.ts";

export { COURIER_AVATAR_ID };

export const VR_RESTROOM_STAGE_ID = "virtual-restroom";
export const LOG_OUT_ID = "vr-log-out";

export const VR_OBJECTS = {
  banner: "vr-banner",
  mirror: "vr-mirror",
  sinks: "vr-sinks",
  dryer: "vr-dryer",
  stallOne: "vr-stall-one",
  stallTwo: "vr-stall-two",
  lightSwitch: "vr-light-switch",
  freshener: "vr-freshener",
  nuke: "vr-nuke",
} as const;

/** The filth on the floor, rendered smiling. */
export const VR_FILTH = {
  puddle: "vr-puddle",
  towel: "vr-towel",
  mess: "vr-mess",
} as const;

/** Stand beside a thing on the floor, a little to its left. */
const besideOnFloor = (rect: VrRect) => ({
  x: rect.x0 * VR_PIXEL - 30,
  y: vrRowBottom(rect.y1) + 4,
});

/** The floor in front of the wall. */
export const VR_FLOOR_TOP = vrRowBottom(VR_FLOOR_Y) + 8;
export const VR_FLOOR_BOTTOM = 796;

/** Where he appears: just out of the LOG OUT door, facing into the room. */
export const VR_ARRIVAL = { x: vrMidX(L.logOut) + 70, y: VR_FLOOR_TOP + 30 };

/** The courier's avatar, holed up in front of stall two. */
export const COURIER_AVATAR_AT = {
  x: vrMidX(L.stallTwo),
  y: VR_FLOOR_TOP + 24,
};

/** Back in the bar: at the port, where he plugged in. */
export const BAR_PORT_SPOT = { x: SOCKET_AT.x + 4, y: BAR_FLOOR_TOP + 12 };

/** Logging in from the port (played by Game, not by clicking anything). */
export const LOG_IN: StageTransition = {
  fromStageId: BAR_STAGE_ID,
  toStageId: VR_RESTROOM_STAGE_ID,
  triggerObjectId: DRYER_SOCKET_ID,
  targetPosition: VR_ARRIVAL,
  targetFacing: "right",
  jack: "in",
};

/** Logging out through the LOG OUT door. */
export const LOG_OUT: StageTransition = {
  fromStageId: VR_RESTROOM_STAGE_ID,
  toStageId: BAR_STAGE_ID,
  triggerObjectId: LOG_OUT_ID,
  targetPosition: BAR_PORT_SPOT,
  targetFacing: "up", // still facing the port
  jack: "out",
};

function artObject(
  id: string,
  name: string,
  rect: VrRect,
  description: string,
  defaultAction: ActionType,
): InteractiveObjectData {
  const polygon = vrRectPolygon(rect);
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

const infront = (rect: VrRect) => ({ x: vrMidX(rect), y: VR_FLOOR_TOP + 12 });

export function createVrRestroomStage(): Stage {
  return {
    id: VR_RESTROOM_STAGE_ID,
    name: "The LooV",
    lightBackground: true,
    looVScreens: true,
    avatarSkin: true,
    backgroundAssetKey: "vr-restroom",
    backgroundWidth: VR_W * VR_PIXEL,
    backgroundHeight: VR_H * VR_PIXEL,
    walkableArea: [
      { x: 16, y: VR_FLOOR_TOP },
      { x: VR_W * VR_PIXEL - 16, y: VR_FLOOR_TOP },
      { x: VR_W * VR_PIXEL - 16, y: VR_FLOOR_BOTTOM },
      { x: 16, y: VR_FLOOR_BOTTOM },
    ],
    objects: [
      artObject(LOG_OUT_ID, "LOG OUT", L.logOut, "The way out", "walk"),
      artObject(VR_OBJECTS.banner, "banner", L.banner, "A banner", "look"),
      artObject(VR_OBJECTS.mirror, "mirror", L.mirror, "A mirror", "look"),
      artObject(VR_OBJECTS.sinks, "sinks", L.sinks, "Two sinks", "use"),
      artObject(VR_OBJECTS.dryer, "hand dryer", L.dryer, "A dryer", "use"),
      artObject(
        VR_OBJECTS.lightSwitch,
        "light switch",
        L.lightSwitch,
        "A switch",
        "use",
      ),
      artObject(
        VR_OBJECTS.freshener,
        "air freshener",
        L.freshener,
        "An air freshener",
        "use",
      ),
      artObject(
        VR_OBJECTS.nuke,
        "NUKE console",
        L.nuke,
        "A big red button",
        "look",
      ),
      artObject(VR_FILTH.puddle, "smiley cube", L.puddle, "A puddle", "look"),
      artObject(VR_FILTH.towel, "smiley triangle", L.towel, "A towel", "look"),
      artObject(VR_FILTH.mess, "smiley ball", L.mess, "A hot mess", "look"),
      artObject(VR_OBJECTS.stallOne, "stall 1", L.stallOne, "A stall", "use"),
      artObject(VR_OBJECTS.stallTwo, "stall 2", L.stallTwo, "A stall", "open"),
    ],
    characterStartPosition: VR_ARRIVAL,
    interactionPoints: new Map([
      [LOG_OUT_ID, { x: vrMidX(L.logOut), y: VR_FLOOR_TOP + 12 }],
      [VR_OBJECTS.banner, { x: vrMidX(L.banner), y: VR_FLOOR_TOP + 40 }],
      [VR_OBJECTS.mirror, infront(L.mirror)],
      [VR_OBJECTS.sinks, infront(L.sinks)],
      [VR_OBJECTS.dryer, infront(L.dryer)],
      [VR_OBJECTS.lightSwitch, infront(L.lightSwitch)],
      [VR_OBJECTS.freshener, infront(L.freshener)],
      [VR_OBJECTS.nuke, infront(L.nuke)],
      [VR_FILTH.puddle, besideOnFloor(L.puddle)],
      [VR_FILTH.towel, besideOnFloor(L.towel)],
      [VR_FILTH.mess, besideOnFloor(L.mess)],
      [VR_OBJECTS.stallOne, infront(L.stallOne)],
      // The avatar is in the way: stand to his left.
      [
        VR_OBJECTS.stallTwo,
        { x: COURIER_AVATAR_AT.x - 110, y: VR_FLOOR_TOP + 24 },
      ],
    ]),
    perspectiveScale: {
      minY: VR_FLOOR_TOP,
      maxY: VR_FLOOR_BOTTOM,
      minScale: 232 / 144,
      maxScale: 262 / 144,
    },
    perspectiveMovement: { yMovementFactor: 0.6 },
    npcs: [
      {
        id: COURIER_AVATAR_ID,
        name: "courier avatar",
        position: { ...COURIER_AVATAR_AT },
        description: "A pastel avatar in a courier's helmet and pack.",
        defaultAction: "talk",
        spriteType: "courierAvatar",
        facingDirection: "down",
        seated: true, // he isn't moving from that stall
        interactionPoint: {
          x: COURIER_AVATAR_AT.x - 110,
          y: COURIER_AVATAR_AT.y,
        },
        ambientLines: [
          "*taps his visor nervously*",
          "*hums along to the lobby music*",
          "*glances at the LOG OUT door, then decides against it*",
        ],
      },
    ],
  };
}

/** Looking at the NUKE console (Game plays it as a scene: now he knows). */
export const NUKE_LOOK =
  "A big red button under glass: NUKE. The label says 'DEEP CLEAN. FOR HOT MESSES. STERILISES THE RESTROOM AND EVERYTHING IN IT.'";

/** What the player says about the virtual restroom's things, per action. */
export const VR_RESPONSES: Record<
  string,
  Partial<Record<ActionType, string>>
> = {
  [LOG_OUT_ID]: {
    look: "A glowing door marked LOG OUT. Back to the real bar, and its real smell.",
    open: "It's a door made of light. It's open in every way that matters.",
  },
  [VR_OBJECTS.banner]: {
    look: "A ticker: WELCOME TO THE LOOV, then a lot about this copy being unlicensed and never getting updated. Reassuring.",
    get: "It's floating out of reach. On purpose, I bet.",
  },
  [VR_OBJECTS.mirror]: {
    look: "The free default skin. A tracksuit nobody would buy, when the mirror isn't showing ads. They didn't even give me better hair.",
    use: "I wave. My reflection waves back, half a second late. Lag.",
  },
  [VR_OBJECTS.sinks]: {
    look: "Two spotless sinks. The real ones definitely aren't.",
  },
  [VR_OBJECTS.dryer]: {
    look: "A hand dryer with a smiley face. It's the happiest thing in the district.",
    talk: "Hello, dryer. ...It's still smiling. That's worse.",
  },
  [VR_OBJECTS.stallOne]: {
    look: "Stall 1. Pink, empty, and suspiciously clean. There's a flush icon on the door.",
    open: "There's nobody in there. There's barely a there in there.",
  },
  [VR_OBJECTS.lightSwitch]: {
    look: "A light switch. Somebody stuck a little heart on it.",
    talk: "Lights, listen to me...",
    get: "It's part of the wall. Everything here is part of the wall.",
  },
  [VR_OBJECTS.freshener]: {
    look: "An air freshener. 'LAVENDER BREEZE. NOW WITH MORE BREEZE.'",
    get: "It's bolted on. Virtually.",
  },
  [VR_OBJECTS.nuke]: {
    look: NUKE_LOOK,
    talk: "Please don't go off. Please don't go off.",
    get: "It's built into the wall. And I'm not carrying a NUKE around.",
    open: "The glass cover is locked. There's a tiny red light by the keyhole.",
  },
  [VR_OBJECTS.stallTwo]: {
    look: "Stall 2. Locked. The little red dot says someone's in there in real life.",
    open: "Locked. And he's standing right in front of it.",
  },
  [VR_FILTH.puddle]: {
    look: "A little blue cube with a smile. It's how the LooV draws a puddle. The real one isn't smiling. Or water.",
    get: "It isn't really there. And what's really there, I'm not picking up.",
    talk: "It smiled wider. I'm leaving it alone.",
  },
  [VR_FILTH.towel]: {
    look: "A happy yellow triangle. Really, it's a soggy paper towel that's been on that floor since before I was rebooted.",
    get: "My hand goes straight through it. My hand is grateful.",
  },
  [VR_FILTH.mess]: {
    look: "A pink ball, beaming at me. That's the LooV's idea of a hot mess. The real one is nine days old and not beaming.",
    get: "Absolutely not. Not virtually, not really, not ever.",
    talk: "It's beaming at me. I feel like I owe it an apology.",
  },
  [COURIER_AVATAR_ID]: {
    look: "A pastel avatar in a courier helmet and a big glowing pack. Subtle.",
    get: "He's an avatar. There's nothing to get hold of.",
  },
};
