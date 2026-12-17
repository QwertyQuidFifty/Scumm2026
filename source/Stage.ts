import type { BattleLayout } from "./effects/siegeBattle";
import type { MapBattleLayout } from "./effects/mapBattle";
import type { Backdrop } from "./stages/stageBackground";
import type { PanEdges } from "./navigation/camera";
import { Position } from "./types";
import { InteractiveObjectData } from "./InteractiveObject";
import { NPCData } from "./NPC";
import type { StreetPath } from "./navigation/passersby";

export interface PerspectiveScale {
  minY: number; // Y coordinate for minimum scale (background/far)
  maxY: number; // Y coordinate for maximum scale (foreground/near)
  minScale: number; // Scale factor at minY (e.g., 0.5 = 50% size)
  maxScale: number; // Scale factor at maxY (e.g., 1.5 = 150% size)
}

export interface PerspectiveMovement {
  yMovementFactor: number; // Factor to reduce Y-axis movement (1.0 = normal, 0.5 = half speed, etc.)
}

/**
 * Something in the scene that makes noises now and then (a restroom, a
 * jukebox, a vent), shown as sound captions like "*FLUSH*".
 */
export interface AmbientSource {
  /** Matches an object id, so talking to it can quiet it for a while. */
  id: string;
  /** Where the caption sits: its bottom centre, in world coordinates. */
  position: Position;
  lines: string[];
  color: number;
}

export interface Stage {
  id: string;
  name: string;
  backgroundAssetKey: string;
  backgroundWidth: number;
  backgroundHeight: number;
  walkableArea: Position[];
  obstacles?: Position[][]; // Footprints of props inside the walkable area that block walking
  /**
   * A different floor once a story flag is set (the scrapyard overpass
   * opens up when the siege ends). See stages/stageFloor.
   */
  floorWhen?: {
    flag: string;
    walkableArea: Position[];
    obstacles?: Position[][];
  };
  /**
   * Streets and paths to keep to (maps): when set, the player walks along
   * these instead of across the floor, to the nearest point on them.
   */
  routes?: Position[][];
  /** A map: its painted lights twinkle and haze drifts over it. */
  mapAmbience?: boolean;
  /** A battle going on in the distance, until its flag is set. */
  battle?: {
    layout: BattleLayout;
    pixel: number;
    goneWithFlag: string;
    /** How fast the ground it's fought over pans (see backdrops). */
    speed: number;
  };
  /**
   * Someone's shadow in a lit window (art pixels in the background,
   * `pixel` world units each).
   */
  windowShadow?: {
    window: { x0: number; y0: number; x1: number; y1: number };
    pixel: number;
    /** Talking to this object talks to whoever casts it. */
    objectId: string;
  };
  /** A battle as seen from the map, until a story flag is set. */
  mapBattle?: { layout: MapBattleLayout; pixel: number; goneWithFlag: string };
  /** Pictures further off than the background, which pan more slowly. */
  backdrops?: Backdrop[];
  /** Other pictures to use once a story flag is set. */
  backgroundWhen?: { flag: string; assetKey: string; backdrops?: Backdrop[] };
  /** The player wears the LooV's free default skin here. */
  avatarSkin?: boolean;
  /** The player's walking speed here, px per second (default PLAYER_WALK_SPEED). */
  walkSpeed?: number;
  /** The LooV's banner ticker and mirror ads, drawn over the background. */
  looVScreens?: boolean;
  /**
   * A map: other people walk its routes (scenery only), coming out of and
   * going into these places.
   */
  mapWalkers?: { doors: Position[] };
  /** A map: pointing at a place shows its name just above the pointer. */
  placeNamesAtCursor?: boolean;
  objects: InteractiveObjectData[];
  npcs?: NPCData[]; // Optional NPCs for this stage
  characterStartPosition: Position;
  keyPosition?: Position; // Optional key sprite position for this stage
  interactionPoints?: Map<string, Position>; // objectId -> interaction position
  perspectiveScale?: PerspectiveScale; // Optional perspective scaling configuration
  perspectiveMovement?: PerspectiveMovement; // Optional perspective movement configuration
  /** People walk through, along this path, without stopping. */
  passersBy?: StreetPath;
  /**
   * Where on the screen the camera starts to pan in a wide stage, as
   * fractions of the screen (see PanEdges). Leave out for the usual
   * middle band.
   */
  cameraPanAt?: PanEdges;
  /** A light picture: dialogue choices get a dark box to stay readable. */
  lightBackground?: boolean;
  /** Things that make noises now and then (sound captions). */
  ambientSources?: AmbientSource[];
}

export interface StageTransition {
  fromStageId: string;
  toStageId: string;
  triggerObjectId: string; // Object that triggers the transition
  targetPosition?: Position; // Where to place character in new stage
  /** Which way the character faces on arrival. */
  targetFacing?: "left" | "right" | "up" | "down";
  /**
   * Walk in: the character appears here (in the distance, or just off the
   * bottom of the screen) and walks the last few steps to targetPosition.
   */
  walkInFrom?: Position;
  /** Jacking into a virtual place ("in") or out of one: the glitchy
   * jack-in effect instead of a plain cut (effects/jackIn.ts). */
  jack?: "in" | "out";
}
