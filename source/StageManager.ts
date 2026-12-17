import { CRYPTIC_DOOR_POLYGON } from "./overlays/crypticDoorway";
import { BAR_ARRIVAL, BAR_STAGE_ID, createBarStage } from "./stages/barStage";
import {
  MAP_SPAWN_POINT_ID,
  MAP_SPAWN_SPOT,
  OVERWORLD_STAGE_ID,
  ROAD_OUT_ID,
  STREET_FAR_END,
  STREET_WALK_IN_TO,
  createOverworldStage,
} from "./stages/overworldStage";
import { unlockedObjects } from "./stages/lockedObjects";
import { presentNPCs } from "./npcPresence";
import { K7_COUNTER_SPOT } from "./scenes/k7Greeting";
import { PREACHER_ID } from "./dialogues/preacher";
import { DELIVERY_JOB_FLAG } from "./items/parcels";
import { createVrRestroomStage, LOG_OUT } from "./stages/vrRestroomStage";
import {
  HAVEN_GATE_TRANSITIONS,
  createHavenGateStage,
} from "./stages/havenGateStage";
import {
  createScrapyardStage,
  SCRAPYARD_TRANSITIONS,
} from "./stages/scrapyardStage";

import { Sprite, Container, Renderer } from "pixi.js";
import { Stage, StageTransition } from "./Stage";
import { AssetManager } from "./AssetManager";
import { ObjectManager } from "./ObjectManager";
import { KeySprite } from "./KeySprite";
import { FALLEN_GNAT_ID, GNATS_ID, SWARM } from "./scenes/gnats";
import {
  BOWL_FOOT,
  CRATE,
  CRATE_ID,
  CRATE_SIZE,
  SAMPLE_BOWL_ID,
} from "./scenes/courier";
import { NPCManager } from "./NPCManager";
import { DepthManager } from "./DepthManager";
import { StageOverlayManager } from "./StageOverlay";
import { StageOverlayAssets, STOOL_FOOTPRINT } from "./StageOverlayAssets";
import { DOOR_POLYGON } from "./overlays/openDoorway";
import { SHOP_EXIT_POLYGON } from "./overlays/closedDoor";
import { NeonSignLayer } from "./effects/NeonSignLayer";
import { HutShadowLayer } from "./effects/HutShadowLayer";
import { MapBattleLayer } from "./effects/MapBattleLayer";
import { MapAmbienceLayer } from "./effects/MapAmbienceLayer";
import { LooVScreensLayer } from "./effects/LooVScreensLayer";
import { backdropDrift, stagePictures } from "./stages/stageBackground";
import { SiegeBattleLayer } from "./effects/SiegeBattleLayer";
import { signsForStage } from "./effects/neonSigns";
import { WalkBehindLayer } from "./effects/WalkBehindLayer";
import { coveringScenery, walkBehindsForStage } from "./effects/walkBehinds";

/** On the street in front of the bar door (where you come out of the bar). */
const STREET_BAR_DOOR_SPOT = { x: 704, y: 664 }; // left of the bouncer (756, 659)

export class StageManager {
  private stages: Map<string, Stage> = new Map();
  private transitions: StageTransition[] = [];
  private currentStage?: Stage;
  private backgroundSprite?: Sprite;
  private neonLayer?: NeonSignLayer;
  private mapAmbience?: MapAmbienceLayer;
  private looVScreens?: LooVScreensLayer;
  private mapBattle?: MapBattleLayer;
  private windowShadow?: HutShadowLayer;
  private battle?: SiegeBattleLayer;
  /** Pictures behind the background, panning more slowly. */
  private backdrops: {
    sprite: Sprite;
    speed: number;
    /** Signs painted on it, panning with it. */
    neon?: NeonSignLayer;
  }[] = [];
  /** How far the view has panned. */
  private scroll = 0;
  private walkBehinds?: WalkBehindLayer;
  private keySprite?: KeySprite;
  private stageContainer: Container;
  private assetManager: AssetManager;
  private objectManager: ObjectManager;
  private npcManager?: NPCManager;
  private depthManager?: DepthManager;
  private stageOverlayManager: StageOverlayManager;
  private renderer?: Renderer;
  // Track objects that have been permanently removed from stages
  private removedObjects: Map<string, Set<string>> = new Map(); // stageId -> Set<objectId>
  private hasFlag: (key: string) => boolean = () => false;
  constructor(assetManager: AssetManager, objectManager: ObjectManager) {
    this.assetManager = assetManager;
    this.objectManager = objectManager;
    this.stageContainer = new Container();
    this.stageOverlayManager = new StageOverlayManager();
  }

  setRenderer(renderer: Renderer): void {
    this.renderer = renderer;
    this.stageOverlayManager.setRenderer(renderer);
  }

  // Initialize the stage system with predefined stages
  initializeStages(): void {
    // Define the current cyberpunk stage
    const cyberpunkStage: Stage = {
      id: "cyberpunk-street",
      name: "Cyberpunk Street",
      backgroundAssetKey: "cyberpunk",
      backgroundWidth: 1024,
      backgroundHeight: 768,
      walkableArea: [
        // The floor stops short of the bottom of the picture (the camera
        // stands on the near cobbles), so it stays within the perspective
        // range below: everywhere you can walk, distance changes size.
        { x: 0, y: 740 },
        { x: 3, y: 692 }, // 652 + 40
        { x: 387, y: 610 }, // 570 + 40
        { x: 568, y: 610 }, // 570 + 40
        // The cryptic door's step: a strip at the threshold's height in
        // front of the door, so the opening can walk the player straight
        // out of it, sideways, and leave them somewhere they can walk from.
        { x: 836, y: 674 },
        { x: 836, y: 650 },
        { x: 950, y: 672 },
        { x: 950, y: 701 },
        { x: 976, y: 707 }, // 667 + 40
        { x: 1024, y: 740 },
      ],
      objects: [
        {
          id: "hotel-sign",
          name: "hotel sign",
          position: { x: 20 * (1024 / 320), y: 30 * (768 / 200) },
          width: 60 * (1024 / 320),
          height: 40 * (768 / 200),
          description: "A glowing neon hotel sign",
          defaultAction: "look",
          polygon: [
            { x: 164, y: 57 }, // 17 + 40 (background offset)
            { x: 222, y: 69 }, // 29 + 40
            { x: 226, y: 404 }, // 364 + 40
            { x: 166, y: 394 }, // 354 + 40
          ],
        },
        {
          id: "bar-sign",
          name: "bar sign",
          position: { x: 240 * (1024 / 320), y: 45 * (768 / 200) },
          width: 40 * (1024 / 320),
          height: 25 * (768 / 200),
          description: "A red neon bar sign",
          defaultAction: "look",
          polygon: [
            { x: 655, y: 404 }, // 364 + 40
            { x: 755, y: 356 }, // 316 + 40
            { x: 750, y: 454 }, // 414 + 40
            { x: 658, y: 483 }, // 443 + 40
          ],
        },
        {
          id: "building-entrance",
          name: "building entrance",
          position: { x: 80 * (1024 / 320), y: 80 * (768 / 200) },
          width: 30 * (1024 / 320),
          height: 60 * (768 / 200),
          description: "A dark building entrance",
          defaultAction: "open",
          polygon: DOOR_POLYGON, // shared with the open-door overlay art
        },
        {
          id: "cryptic-door",
          name: "cryptic door",
          position: { x: 20 * (1024 / 320), y: 30 * (768 / 200) },
          width: 60 * (1024 / 320),
          height: 40 * (768 / 200),
          description: "An ornate door without a handle",
          defaultAction: "open",
          polygon: CRYPTIC_DOOR_POLYGON, // shared with the open-door art
        },
        {
          id: "city-in-distance",
          name: "city in distance",
          position: { x: 20 * (1024 / 320), y: 30 * (768 / 200) },
          width: 60 * (1024 / 320),
          height: 40 * (768 / 200),
          description: "The street leads into the depth of the city",
          defaultAction: "walk",
          polygon: [
            { x: 419, y: 464 }, // 424 + 40
            { x: 552, y: 464 }, // 424 + 40
            { x: 552, y: 582 }, // 542 + 40
            { x: 419, y: 582 }, // 542 + 40
          ],
        },
        {
          id: "bar-door",
          name: "bar",
          position: { x: 20 * (1024 / 320), y: 30 * (768 / 200) },
          width: 60 * (1024 / 320),
          height: 40 * (768 / 200),
          description: "The dimly lit entrance to the bar",
          defaultAction: "walk",
          polygon: [
            { x: 720, y: 534 }, // 494 + 40
            { x: 746, y: 536 }, // 496 + 40
            { x: 746, y: 637 }, // 597 + 40
            { x: 720, y: 633 }, // 593 + 40
          ],
        },
        {
          id: CRATE_ID,
          name: "delivery crate",
          position: {
            x: CRATE.x - CRATE_SIZE.w / 2,
            y: CRATE.y - CRATE_SIZE.h,
          },
          width: 78,
          height: 72,
          description: "A locked delivery crate on a dolly",
          defaultAction: "open",
        },
        {
          id: GNATS_ID,
          name: "gnats",
          position: { x: SWARM.x - 52, y: SWARM.y - 40 },
          width: 104,
          height: 80,
          description: "A swarm of tiny drones",
          defaultAction: "look",
        },
      ],
      npcs: [
        {
          // Jake is behind his bar now (see stages/barStage.ts); the door
          // has a bouncer.
          id: "bouncer",
          name: "bouncer",
          position: { x: 756, y: 659 }, // Beside the bar door
          description:
            "A wall of muscle in a long coat and mirrored shades, minding the bar door.",
          dialogues: [
            "No chip, no entry. House rules.",
            "Jake's inside. Don't make me come in after you.",
            "Seen a skinny guy with a cable habit? Owes some people money.",
            "Keep it moving.",
          ],
          ambientLines: [
            "*cracks his knuckles, one at a time*",
            "*mutters into the earpiece*",
            "Nobody's on the list. There is no list.",
          ],
          defaultAction: "talk",
          spriteType: "bouncer",
          facingDirection: "left",
          interactionPoint: { x: 681, y: 667 }, // In front of him on the street
        },
        {
          id: "street-vendor",
          name: "Maya",
          unknownName: "street vendor",
          goneWithFlag: DELIVERY_JOB_FLAG, // moves on once he has the parcels
          position: { x: 36, y: 712 }, // On the street
          description:
            "A street vendor selling data chips and tech components.",
          dialogues: [
            "Got some rare tech here.",
            "Don't trust the corpo suits.",
            "Credits first, questions later.",
          ],
          defaultAction: "talk",
          spriteType: "customer",
          facingDirection: "right", // Maya faces right
          interactionPoint: { x: 145, y: 703 }, // Stand in front of vendor on street
        },
        {
          // Takes Maya's corner once she has gone.
          id: PREACHER_ID,
          name: "Brother Tutorial",
          unknownName: "preacher",
          requiresFlag: DELIVERY_JOB_FLAG,
          position: { x: 36, y: 712 },
          description:
            "A preacher in a propeller beanie, handing out leaflets nobody takes.",
          ambientLines: [
            "Blessed are the beginners!",
            "Do not grind! Do not spec! Do not min-max!",
            "*spins the propeller on the beanie, reverently*",
            "Return to the starter zone, all of you!",
            "Every upgrade is a step down!",
          ],
          defaultAction: "talk",
          spriteType: "preacher",
          facingDirection: "right",
          interactionPoint: { x: 145, y: 703 },
        },
      ],
      characterStartPosition: { x: 400, y: 690 },
      interactionPoints: new Map([
        ["hotel-sign", { x: 202, y: 657 }], // Near hotel sign, on street (617 + 40)
        ["bar-sign", { x: 689, y: 656 }], // Near bar sign, on street (616 + 40)
        ["building-entrance", { x: 108, y: 686 }], // Near building entrance, on street (646 + 40)
        [GNATS_ID, { x: 410, y: 676 }], // Beside the swarm
        [FALLEN_GNAT_ID, { x: 395, y: 680 }],
        [CRATE_ID, { x: CRATE.x - 22, y: CRATE.y + 14 }], // on the floor, in front
        ["bar-door", STREET_BAR_DOOR_SPOT], // On the street in front of the bar door
        ["cryptic-door", { x: 896, y: 713 }], // Right side of the street below bar entrance (673 + 40)
        ["city-in-distance", { x: 470, y: 616 }], // City in distance, on street (576 + 40)
      ]),
      passersBy: {
        far: { x: 477, y: 597 }, // where the road runs out of sight
        frontY: 740,
        lanes: { minX: 200, maxX: 570 }, // clear of Maya and the bouncer
        exitY: 1040,
        perspective: {
          minY: 600,
          maxY: 740,
          minScale: 50 / 144,
          maxScale: 236 / 144,
        },
      },
      perspectiveScale: {
        minY: 600, // At bar door position (background)
        maxY: 740, // Front edge of the walkable floor
        minScale: 50 / 144, // Scale factor for 50px height at bar door (50 / sprite height 144)
        // Same growth as before (200px at the cryptic door, y=713),
        // continued to the front of the floor: 236px at y=740.
        maxScale: 236 / 144,
      },
      perspectiveMovement: {
        yMovementFactor: 0.2, // Reduce Y-axis movement by 50% for isometric feel
      },
    };

    this.addStage(cyberpunkStage);

    // Define a test indoor stage (using mechstore background)
    const testIndoorStage: Stage = {
      id: "test-indoor",
      name: "Mech Store",
      backgroundAssetKey: "mechstore",
      backgroundWidth: 1024,
      backgroundHeight: 768,
      walkableArea: [
        // Floor area of the mechstore
        { x: 336, y: 613 },
        { x: 899, y: 613 },
        { x: 899, y: 772 },
        { x: 227, y: 772 },
        { x: 336, y: 613 },
      ],
      objects: [
        {
          id: "exit-door",
          name: "exit door",
          position: { x: 50, y: 400 },
          width: 100,
          height: 150,
          description: "The exit door leading back to the street",
          defaultAction: "open",
          polygon: SHOP_EXIT_POLYGON, // shared with the closed-door art
        },
        {
          id: SAMPLE_BOWL_ID,
          name: "free samples",
          position: { x: BOWL_FOOT.x - 32, y: BOWL_FOOT.y - 34 },
          width: 64,
          height: 36,
          description: "A bowl of free samples",
          defaultAction: "get",
        },
        {
          id: "stool-small",
          name: "small stool",
          position: { x: 500, y: 650 }, // Match overlay position
          width: 64,
          height: 64,
          description: "A small wooden stool",
          defaultAction: "look",
          polygon: [
            { x: 554, y: 595 }, // 500-32, 650-32 (32px margin around center)
            { x: 655, y: 595 }, // 500+32, 650-32
            { x: 652, y: 678 }, // 500+32, 650+32
            { x: 554, y: 678 }, // 500-32, 650+32
          ],
        },
      ],
      npcs: [
        {
          id: "shopkeeper",
          name: "Unit K-7",
          // Behind the counter: legs hidden by the counter walk-behind
          // (its base is at y=607), head and chest above the counter top.
          position: { x: 435, y: 525 },
          description:
            "A shopkeeper android. Its visor flickers as it watches you.",
          // Said on its own now and then; Talk opens its dialogue tree.
          ambientLines: [
            "Welcome to the Mech Store. Parts, repairs, no questions asked.",
            "My sensors indicate you require an upgrade.",
            "Credits and vouchers accepted. Excuses are not legal tender.",
            "Please do not touch the merchandise. It bites.",
            "Free samples on the counter. One per customer. Customers have ID.",
          ],
          defaultAction: "talk",
          spriteType: "android",
          facingDirection: "down",
          // Up against the counter beside it, close enough to hand things
          // over (shared with the greeting scene)
          interactionPoint: { ...K7_COUNTER_SPOT },
        },
      ],
      characterStartPosition: { x: 863, y: 628 },
      interactionPoints: new Map([
        ["exit-door", { x: 850, y: 620 }], // Near the exit door, within walkable area
        ["stool-small", { x: 500, y: 680 }], // In front of the stool, within walkable area
        [SAMPLE_BOWL_ID, { x: 640, y: 625 }], // at the counter's right end
      ]),
      obstacles: [STOOL_FOOTPRINT], // Walk around the stool's legs
      perspectiveScale: {
        minY: 613, // At back of room
        maxY: 772, // At front of room
        minScale: 260 / 144, // Fixed scale for 260px height (260 / sprite height 144)
        maxScale: 260 / 144, // Same scale throughout - no variation in small room
      },
      perspectiveMovement: {
        yMovementFactor: 1.0, // Normal movement for indoor stage
      },
    };

    this.addStage(testIndoorStage);

    // Jake's Bar: two screens wide, scrolls with the player.
    this.addStage(createBarStage());

    // The overworld map, out past the far end of the street.
    this.addStage(createOverworldStage());

    // The LooV: the restroom's virtual instance, logged into from the port.
    this.addStage(createVrRestroomStage());
    this.addTransition(LOG_OUT);

    // The Haven gate, walked to from the map.
    this.addStage(createHavenGateStage());
    HAVEN_GATE_TRANSITIONS.forEach((t) => this.addTransition(t));

    // The scrapyard overpass, under siege until the battle's over
    this.addStage(createScrapyardStage());
    SCRAPYARD_TRANSITIONS.forEach((t) => this.addTransition(t));

    // Add transitions between stages
    this.addTransition({
      fromStageId: "cyberpunk-street",
      toStageId: "test-indoor",
      triggerObjectId: "building-entrance",
      targetPosition: { x: 863, y: 628 }, // Center of indoor room
      targetFacing: "down", // into the room
    });

    this.addTransition({
      fromStageId: "test-indoor",
      toStageId: "cyberpunk-street",
      triggerObjectId: "exit-door",
      targetPosition: { x: 104, y: 675 }, // Near building entrance on street
      targetFacing: "right", // out into the street (the door is far left)
    });

    this.addTransition({
      fromStageId: "cyberpunk-street",
      toStageId: BAR_STAGE_ID,
      triggerObjectId: "bar-door",
      targetPosition: BAR_ARRIVAL,
      targetFacing: "down", // into the bar
    });

    this.addTransition({
      fromStageId: BAR_STAGE_ID,
      toStageId: "cyberpunk-street",
      triggerObjectId: "bar-exit",
      targetPosition: STREET_BAR_DOOR_SPOT,
      targetFacing: "left", // away from the bouncer, down the street
    });

    // The road out (Game holds him back until travel is unlocked).
    this.addTransition({
      fromStageId: "cyberpunk-street",
      toStageId: OVERWORLD_STAGE_ID,
      triggerObjectId: ROAD_OUT_ID,
      targetPosition: MAP_SPAWN_SPOT,
      targetFacing: "left", // off into the Wilds
    });

    this.addTransition({
      fromStageId: OVERWORLD_STAGE_ID,
      toStageId: "cyberpunk-street",
      triggerObjectId: MAP_SPAWN_POINT_ID,
      // In from the distance, a few steps down the street.
      walkInFrom: STREET_FAR_END,
      targetPosition: STREET_WALK_IN_TO,
      targetFacing: "down", // back into the street
    });

    console.log(
      `Initialized ${this.stages.size} stages and ${this.transitions.length} transitions`,
    );
  }

  setNPCManager(npcManager: NPCManager): void {
    this.npcManager = npcManager;
    // Scenery drawn in front of an NPC takes clicks on the parts it hides
    npcManager.setOcclusionCheck(
      (x, y, depthY) =>
        !!this.currentStage &&
        coveringScenery(this.currentStage.id, x, y, depthY) !== undefined,
    );
  }

  /** How locked objects ask about story flags (set by Game). */
  setFlagCheck(hasFlag: (key: string) => boolean): void {
    this.hasFlag = hasFlag;
  }

  setDepthManager(depthManager: DepthManager): void {
    this.depthManager = depthManager;
  }

  addStage(stage: Stage): void {
    this.stages.set(stage.id, stage);
  }

  addTransition(transition: StageTransition): void {
    this.transitions.push(transition);
  }

  findTransition(
    fromStageId: string,
    triggerObjectId: string,
  ): StageTransition | undefined {
    return this.transitions.find(
      (t) =>
        t.fromStageId === fromStageId && t.triggerObjectId === triggerObjectId,
    );
  }

  async transitionToStage(
    toStageId: string,
    parentContainer: Container,
    targetPosition?: { x: number; y: number },
  ): Promise<{
    success: boolean;
    stage?: Stage;
    characterPosition?: { x: number; y: number };
  }> {
    const targetStage = this.stages.get(toStageId);
    if (!targetStage) {
      console.error(`Target stage not found: ${toStageId}`);
      return { success: false };
    }

    console.log(
      `Transitioning from ${this.currentStage?.name || "unknown"} to ${targetStage.name}`,
    );
    console.log(
      `Target stage has ${targetStage.npcs?.length || 0} NPCs defined`,
    );

    // Load the new stage
    const success = await this.loadStage(toStageId, parentContainer);
    if (!success) {
      return { success: false };
    }

    console.log(`Stage transition completed, checking NPC container...`);
    if (this.npcManager) {
      const container = this.npcManager.getContainer();
      console.log(
        `NPC container after transition: ${container.children.length} children, visible: ${container.visible}`,
      );
    }

    // Determine character position in new stage
    const characterPosition =
      targetPosition || targetStage.characterStartPosition;

    return {
      success: true,
      stage: targetStage,
      characterPosition,
    };
  }

  getCurrentStage(): Stage | undefined {
    return this.currentStage;
  }

  getStage(stageId: string): Stage | undefined {
    return this.stages.get(stageId);
  }

  async loadStage(
    stageId: string,
    parentContainer: Container,
  ): Promise<boolean> {
    const stage = this.stages.get(stageId);
    if (!stage) {
      console.error(`Stage not found: ${stageId}`);
      return false;
    }

    // Clean up current stage if exists
    this.cleanupCurrentStage();

    console.log(`Loading stage: ${stage.name}`);

    // Load background
    const success = await this.loadBackground(stage, parentContainer);
    if (!success) {
      return false;
    }

    // Load objects
    this.loadObjects(stage);

    // Load key sprite if defined
    if (stage.keyPosition) {
      this.loadKeySprite(stage, parentContainer);
    }

    // Load NPCs if defined
    console.log(`About to load NPCs for stage: ${stage.name}`);
    if (stage.npcs && this.npcManager) {
      this.loadNPCs(stage);

      // Debug NPC container after loading
      const npcContainer = this.npcManager.getContainer();
      console.log(
        `After loading NPCs: container has ${npcContainer.children.length} children`,
      );
      console.log(
        `NPC container parent: ${npcContainer.parent?.constructor.name || "none"}`,
      );
    } else {
      console.log(
        `Skipping NPC loading: stage.npcs=${!!stage.npcs}, this.npcManager=${!!this.npcManager}`,
      );
    }

    // Load stage overlays
    if (this.renderer) {
      await this.loadStageOverlays(stage, parentContainer);
    }

    this.currentStage = stage;
    console.log(`Stage loaded successfully: ${stage.name}`);
    return true;
  }

  private async loadStageOverlays(
    stage: Stage,
    parentContainer: Container,
  ): Promise<void> {
    // Get all overlay assets for this stage
    // Some come and go with the story (the scrapyard's siege).
    const overlayAssets = presentNPCs(
      StageOverlayAssets.getStageOverlayAssets(stage.id),
      this.hasFlag,
    );

    if (overlayAssets.length > 0) {
      for (const assetDef of overlayAssets) {
        let texture;

        if (assetDef.assetType === "polygon" && assetDef.polygon) {
          // Create texture from polygon data
          texture = StageOverlayAssets.createPolygonTexture(
            this.renderer!,
            assetDef.polygon,
            assetDef.fillColor,
            assetDef.innerFillColor,
          );
        } else if (assetDef.assetType === "pixelart" && assetDef.pixelArt) {
          texture = StageOverlayAssets.createPixelArtTexture(
            this.renderer!,
            assetDef.pixelArt,
          );
        } else if (assetDef.assetType === "png" && assetDef.pngPath) {
          // Load PNG asset
          try {
            texture = await this.assetManager.loadAsset(
              assetDef.assetKey,
              assetDef.pngPath,
            );
          } catch (error) {
            console.error(
              `Failed to load PNG overlay asset ${assetDef.id}: ${error}`,
            );
            continue;
          }
        } else {
          console.warn(`Invalid asset definition for overlay: ${assetDef.id}`);
          continue;
        }

        // Add overlay using the asset definition
        const success = this.stageOverlayManager.addOverlay(assetDef, texture);
        if (!success) {
          console.error(`Failed to add overlay: ${assetDef.id}`);
        }
      }

      // Register overlays individually with depth manager based on their z-index type
      if (this.depthManager) {
        // Register each overlay separately with appropriate depth
        const overlayManager = this.stageOverlayManager;
        let backgroundCount = 0;
        let foregroundCount = 0;

        for (const assetDef of overlayAssets) {
          const overlay = overlayManager.getOverlay(assetDef.id);
          if (overlay) {
            let yPosition: number;
            const spriteType: "character" | "npc" | "object" = "object";

            switch (assetDef.zIndexType) {
              case "background":
                yPosition = -500 - backgroundCount; // Behind characters/NPCs
                backgroundCount++;
                break;
              case "inline":
                // Depth line where the prop meets the floor
                yPosition = assetDef.depthY ?? assetDef.position.y;
                break;
              case "foreground":
                yPosition = 10000 + foregroundCount; // In front of everything
                foregroundCount++;
                break;
            }

            this.depthManager.registerSprite(
              `overlay-${assetDef.id}`,
              overlay.getContainer(),
              yPosition,
              spriteType,
            );

            console.log(
              `Registered ${assetDef.zIndexType} overlay ${assetDef.id} at Y position ${yPosition}`,
            );
          }
        }

        console.log(
          `Registered ${overlayAssets.length} overlays with depth manager`,
        );
      } else {
        // Fallback: add overlay container to stage (only once)
        parentContainer.addChild(this.stageOverlayManager.getContainer());
        console.log(
          "No depth manager available, using fallback overlay rendering",
        );
      }

      console.log(
        `Loaded ${overlayAssets.length} overlays for stage: ${stage.name}`,
      );
    }
  }

  private async loadBackground(
    stage: Stage,
    parentContainer: Container,
  ): Promise<boolean> {
    const pictures = stagePictures(stage, this.hasFlag);
    const backgroundTexture = this.assetManager.getAsset(pictures.assetKey);
    if (!backgroundTexture) {
      console.error(`Background texture not found: ${pictures.assetKey}`);
      return false;
    }

    this.backgroundSprite = new Sprite(backgroundTexture);

    // Scale background to fill game area
    this.backgroundSprite.width = stage.backgroundWidth;
    this.backgroundSprite.height = stage.backgroundHeight;

    // Position below action bar (40px down from top)
    this.backgroundSprite.x = 0;
    this.backgroundSprite.y = 40;

    // Register background with depth manager instead of adding directly to stage container
    console.log(`loadBackground: depthManager exists: ${!!this.depthManager}`);
    if (this.depthManager) {
      this.depthManager.registerSprite(
        "background",
        this.backgroundSprite,
        -1000, // Very low Y position to ensure it's always behind everything
        "object",
      );

      // Pictures further off, showing through the gaps in the background
      pictures.backdrops.forEach(({ assetKey, speed }, i) => {
        const texture = this.assetManager.getAsset(assetKey);
        if (!texture) {
          console.error(`Backdrop texture not found: ${assetKey}`);
          return;
        }
        const sprite = new Sprite(texture);
        sprite.width = stage.backgroundWidth;
        sprite.height = stage.backgroundHeight;
        sprite.y = this.backgroundSprite!.y;
        const ownSigns = signsForStage(stage.id).filter(
          (s) => s.backdrop === assetKey,
        );
        const neon =
          ownSigns.length > 0 && this.renderer
            ? new NeonSignLayer(this.renderer, texture, ownSigns, {
                width: stage.backgroundWidth,
                height: stage.backgroundHeight,
              })
            : undefined;
        if (neon) neon.container.y = sprite.y;
        this.backdrops.push({ sprite, speed, neon });
        this.depthManager!.registerSprite(
          `backdrop-${i}`,
          sprite,
          -1100 + i * 10,
          "object",
        );
        if (neon) {
          this.depthManager!.registerSprite(
            `backdrop-${i}-neon`,
            neon.container,
            -1099 + i * 10,
            "object",
          );
        }
      });

      // Animated neon sign overlays, just above the background
      const signs = signsForStage(stage.id).filter((s) => !s.backdrop);
      if (signs.length > 0 && this.renderer) {
        this.neonLayer = new NeonSignLayer(
          this.renderer,
          backgroundTexture,
          signs,
          { width: stage.backgroundWidth, height: stage.backgroundHeight },
        );
        this.neonLayer.container.x = this.backgroundSprite.x;
        this.neonLayer.container.y = this.backgroundSprite.y;
        this.depthManager.registerSprite(
          "neon-signs",
          this.neonLayer.container,
          -999,
          "object",
        );
      }

      // A map's twinkling lights and drifting haze, above the background
      // and below the characters
      if (stage.mapAmbience && this.renderer) {
        this.mapAmbience = new MapAmbienceLayer(
          this.renderer,
          backgroundTexture,
          { width: stage.backgroundWidth, height: stage.backgroundHeight },
        );
        for (const layer of [this.mapAmbience.lights, this.mapAmbience.haze]) {
          layer.x = this.backgroundSprite.x;
          layer.y = this.backgroundSprite.y;
        }
        this.depthManager.registerSprite(
          "map-lights",
          this.mapAmbience.lights,
          -999,
          "object",
        );
        this.depthManager.registerSprite(
          "map-haze",
          this.mapAmbience.haze,
          -998,
          "object",
        );
      }

      // A shadow in a window: over the window's glow, below the people
      if (stage.windowShadow) {
        const { window, pixel } = stage.windowShadow;
        this.windowShadow = new HutShadowLayer(window, pixel);
        this.windowShadow.container.y = this.backgroundSprite.y;
        this.depthManager.registerSprite(
          "window-shadow",
          this.windowShadow.container,
          -998,
          "object",
        );
      }

      // A battle seen from the map: above the haze, below the figures
      if (stage.mapBattle) {
        const { layout, pixel } = stage.mapBattle;
        this.mapBattle = new MapBattleLayer(layout, pixel);
        this.depthManager.registerSprite(
          "map-battle",
          this.mapBattle.container,
          -997,
          "object",
        );
      }

      // The LooV's banner ticker and mirror ads
      if (stage.looVScreens) {
        this.looVScreens = new LooVScreensLayer();
        this.looVScreens.container.x = this.backgroundSprite.x;
        this.looVScreens.container.y = this.backgroundSprite.y;
        this.depthManager.registerSprite(
          "loov-screens",
          this.looVScreens.container,
          -997,
          "object",
        );
      }

      // A battle in the distance: its far side between the backdrops and
      // the background, its near side in front of both
      if (stage.battle) {
        this.battle = new SiegeBattleLayer(
          stage.battle.layout,
          stage.battle.pixel,
        );
        this.depthManager.registerSprite(
          "siege-battle-far",
          this.battle.far,
          -1005,
          "object",
        );
        this.depthManager.registerSprite(
          "siege-battle-near",
          this.battle.near,
          1,
          "object",
        );
      }

      // Walk-behinds: parts of the background drawn over characters behind them
      const walkBehinds = walkBehindsForStage(stage.id);
      if (walkBehinds.length > 0 && this.renderer) {
        this.walkBehinds = new WalkBehindLayer(
          this.renderer,
          backgroundTexture,
          walkBehinds,
          { width: stage.backgroundWidth, height: stage.backgroundHeight },
          { x: this.backgroundSprite.x, y: this.backgroundSprite.y },
        );
        for (const { def, sprite } of this.walkBehinds.sprites) {
          this.depthManager.registerSprite(
            `walk-behind-${def.id}`,
            sprite,
            def.depthY,
            "object",
          );
        }
      }
      console.log(
        "Registered background sprite with depth manager at Y position -1000",
      );
    } else {
      console.log("No depth manager available, using fallback rendering");
      // Fallback: add background to stage container if no depth manager
      this.stageContainer.addChild(this.backgroundSprite);

      // Only add stage container to parent if it's not already added
      if (!this.stageContainer.parent) {
        parentContainer.addChild(this.stageContainer);
      }
    }

    return true;
  }

  private loadObjects(stage: Stage): void {
    // Clear existing objects
    const existingObjects = this.objectManager.getAllObjects();
    for (const obj of existingObjects) {
      this.objectManager.removeObject(obj.id);
    }

    // Add stage objects, but exclude ones that have been permanently removed
    // and places the story hasn't unlocked yet
    let loadedCount = 0;
    for (const objectData of unlockedObjects(stage.objects, this.hasFlag)) {
      if (!this.isObjectRemoved(stage.id, objectData.id)) {
        this.objectManager.addObject(objectData);
        loadedCount++;
      } else {
        console.log(
          `Skipping removed object: ${objectData.id} from stage: ${stage.name}`,
        );
      }
    }

    console.log(
      `Loaded ${loadedCount}/${stage.objects.length} objects for stage: ${stage.name}`,
    );
  }

  private loadKeySprite(stage: Stage, parentContainer: Container): void {
    if (!stage.keyPosition) return;

    // Don't load key sprite if the golden-key object has been removed from this stage
    if (this.isObjectRemoved(stage.id, "golden-key")) {
      console.log(
        `Key sprite not loaded - golden-key has been removed from stage: ${stage.name}`,
      );
      return;
    }

    this.keySprite = new KeySprite();
    this.keySprite.x = stage.keyPosition.x;
    this.keySprite.y = stage.keyPosition.y;

    // Register key sprite with depth manager
    if (this.depthManager) {
      this.depthManager.registerSprite(
        "key-sprite",
        this.keySprite,
        stage.keyPosition.y,
        "object",
      );
      console.log(
        `Registered key sprite with depth manager at Y position ${stage.keyPosition.y}`,
      );
    } else {
      parentContainer.addChild(this.keySprite);
    }
  }

  private loadNPCs(stage: Stage): void {
    console.log(`loadNPCs called for stage: ${stage.name}`);
    console.log(`stage.npcs exists: ${!!stage.npcs}`);
    console.log(`stage.npcs length: ${stage.npcs?.length || 0}`);
    console.log(`this.npcManager exists: ${!!this.npcManager}`);

    if (stage.npcs) {
      console.log(
        "NPCs in stage:",
        stage.npcs.map((npc) => ({
          id: npc.id,
          name: npc.name,
          spriteType: npc.spriteType,
        })),
      );
    }

    if (!stage.npcs || !this.npcManager) {
      console.log(
        `No NPCs to load for stage: ${stage.name} (npcs: ${!!stage.npcs}, npcManager: ${!!this.npcManager})`,
      );
      return;
    }

    console.log(`Loading ${stage.npcs.length} NPCs for stage: ${stage.name}`);

    // Clear existing NPCs from depth manager first
    if (this.depthManager) {
      // Remove all NPC sprites from depth manager
      const existingNPCs = this.npcManager.getAllNPCs();
      for (const npc of existingNPCs) {
        this.depthManager.unregisterSprite(`npc-${npc.getId()}`);
      }
    }

    // Clear existing NPCs
    this.npcManager.clearAllNPCs();

    // Add stage NPCs
    let loadedCount = 0;
    for (const npcData of presentNPCs(stage.npcs, this.hasFlag)) {
      console.log(
        `Attempting to add NPC: ${npcData.name} (${npcData.id}) with sprite type: ${npcData.spriteType}`,
      );
      const success = this.npcManager.addNPC(npcData);
      if (success) {
        loadedCount++;
        console.log(`Successfully added NPC: ${npcData.name}`);

        // Register NPC with depth manager
        console.log(
          `loadNPCs: depthManager exists: ${!!this.depthManager} for NPC ${npcData.name}`,
        );
        if (this.depthManager) {
          const npc = this.npcManager.getNPC(npcData.id);
          if (npc) {
            this.depthManager.registerSprite(
              `npc-${npcData.id}`,
              npc.getSprite(),
              npcData.position.y,
              "npc",
            );
            console.log(
              `Registered NPC ${npcData.name} with depth manager at Y position ${npcData.position.y}`,
            );
          } else {
            console.log(
              `Could not get NPC ${npcData.name} from NPCManager for depth registration`,
            );
          }
        } else {
          console.log(`No depth manager available for NPC ${npcData.name}`);
        }
      } else {
        console.error(`Failed to add NPC: ${npcData.name}`);
      }
    }

    console.log(
      `Loaded ${loadedCount}/${stage.npcs.length} NPCs for stage: ${stage.name}`,
    );

    // Set walkable area for all NPCs
    this.npcManager.setWalkableArea(stage.walkableArea);

    // Force depth sort after loading all NPCs
    if (this.depthManager) {
      this.depthManager.forceSortSprites();
    }
  }

  private cleanupCurrentStage(): void {
    // Remove stage container from parent
    if (this.stageContainer.parent) {
      this.stageContainer.parent.removeChild(this.stageContainer);
    }

    // Unregister background from depth manager
    if (this.depthManager && this.backgroundSprite) {
      this.depthManager.unregisterSprite("background");
    }

    // Remove walk-behinds
    if (this.walkBehinds) {
      for (const { def } of this.walkBehinds.sprites) {
        this.depthManager?.unregisterSprite(`walk-behind-${def.id}`);
      }
      this.walkBehinds.destroy();
      this.walkBehinds = undefined;
    }

    // Remove neon sign overlays
    if (this.neonLayer) {
      this.depthManager?.unregisterSprite("neon-signs");
      this.neonLayer.destroy();
      this.neonLayer = undefined;
    }

    // Remove a map's lights and haze
    if (this.mapAmbience) {
      this.depthManager?.unregisterSprite("map-lights");
      this.depthManager?.unregisterSprite("map-haze");
      this.mapAmbience.destroy();
      this.mapAmbience = undefined;
    }

    // Remove the window's shadow
    if (this.windowShadow) {
      this.depthManager?.unregisterSprite("window-shadow");
      this.windowShadow.destroy();
      this.windowShadow = undefined;
    }

    // Remove the map's battle
    if (this.mapBattle) {
      this.depthManager?.unregisterSprite("map-battle");
      this.mapBattle.destroy();
      this.mapBattle = undefined;
    }

    // Remove the LooV's screens
    if (this.looVScreens) {
      this.depthManager?.unregisterSprite("loov-screens");
      this.looVScreens.destroy();
      this.looVScreens = undefined;
    }

    // Remove the battle
    if (this.battle) {
      this.depthManager?.unregisterSprite("siege-battle-far");
      this.depthManager?.unregisterSprite("siege-battle-near");
      this.battle.destroy();
      this.battle = undefined;
    }

    // Remove the backdrops
    this.backdrops.forEach(({ sprite, neon }, i) => {
      this.depthManager?.unregisterSprite(`backdrop-${i}`);
      sprite.destroy();
      if (neon) {
        this.depthManager?.unregisterSprite(`backdrop-${i}-neon`);
        neon.destroy();
      }
    });
    this.backdrops = [];

    // Remove background sprite
    if (this.backgroundSprite) {
      this.backgroundSprite.destroy();
      this.backgroundSprite = undefined;
    }

    // Unregister key sprite from depth manager
    if (this.depthManager && this.keySprite) {
      this.depthManager.unregisterSprite("key-sprite");
    }

    // Remove key sprite from parent container
    if (this.keySprite && this.keySprite.parent) {
      this.keySprite.parent.removeChild(this.keySprite);
      this.keySprite.destroy();
      this.keySprite = undefined;
    }

    // Clear NPCs
    if (this.npcManager) {
      this.npcManager.clearAllNPCs();
    }

    // Unregister individual stage overlays from depth manager
    if (this.depthManager) {
      // Get all current overlays and unregister them
      const currentStage = this.getCurrentStage();
      if (currentStage) {
        const overlayAssets = StageOverlayAssets.getStageOverlayAssets(
          currentStage.id,
        );
        for (const assetDef of overlayAssets) {
          this.depthManager.unregisterSprite(`overlay-${assetDef.id}`);
        }
      }
    }

    // Clear stage overlays
    this.stageOverlayManager.clearAll();

    // Clear stage container
    this.stageContainer.removeChildren();
  }

  /** Whoever is talking in a dialogue (an NPC or object id), or nobody. */
  setSpeaker(id: string | undefined): void {
    const shadow = this.getCurrentStage()?.windowShadow;
    this.windowShadow?.setSpeaking(!!id && id === shadow?.objectId);
  }

  /** The view has panned: distant pictures lag behind. */
  setScroll(scroll: number): void {
    this.scroll = scroll;
    for (const { sprite, speed, neon } of this.backdrops) {
      sprite.x = backdropDrift(scroll, speed);
      if (neon) neon.container.x = sprite.x;
    }
  }

  /** Animate per-stage background effects (neon signs, a map's lights). */
  updateEffects(timeMs: number): void {
    this.neonLayer?.update(timeMs);
    for (const { neon } of this.backdrops) neon?.update(timeMs);
    this.mapAmbience?.update(timeMs);
    this.looVScreens?.update(timeMs);
    this.windowShadow?.update(timeMs);
    if (this.mapBattle) {
      const over = this.getCurrentStage()?.mapBattle?.goneWithFlag;
      this.mapBattle.container.visible = !over || !this.hasFlag(over);
      this.mapBattle.update(timeMs);
    }
    if (this.battle) {
      const battle = this.getCurrentStage()?.battle;
      const on = !battle || !this.hasFlag(battle.goneWithFlag);
      this.battle.far.visible = on;
      this.battle.near.visible = on;
      this.battle.update(
        timeMs,
        backdropDrift(this.scroll, battle?.speed ?? 1),
      );
    }
  }

  getStageContainer(): Container {
    return this.stageContainer;
  }

  // Methods for triggering overlays
  triggerOverlay(objectId: string, action: string): boolean {
    return this.stageOverlayManager.toggleOverlayByAction(objectId, action);
  }

  getStageOverlayManager(): StageOverlayManager {
    return this.stageOverlayManager;
  }

  getBackgroundSprite(): Sprite | undefined {
    return this.backgroundSprite;
  }

  getKeySprite(): KeySprite | undefined {
    return this.keySprite;
  }

  // Method to remove key sprite (for pickup functionality)\n  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  removeKeySprite(): void {
    if (this.keySprite) {
      // Unregister from depth manager first
      if (this.depthManager) {
        this.depthManager.unregisterSprite("key-sprite");
      }

      // Remove from container if it has a parent
      if (this.keySprite.parent) {
        this.keySprite.parent.removeChild(this.keySprite);
      }

      this.keySprite.destroy();
      this.keySprite = undefined;
    }
  }

  // Track an object as permanently removed from a stage
  markObjectAsRemoved(stageId: string, objectId: string): void {
    if (!this.removedObjects.has(stageId)) {
      this.removedObjects.set(stageId, new Set());
    }
    this.removedObjects.get(stageId)!.add(objectId);
    console.log(`Marked object ${objectId} as removed from stage ${stageId}`);
  }

  // Check if an object has been removed from a stage
  isObjectRemoved(stageId: string, objectId: string): boolean {
    const removedSet = this.removedObjects.get(stageId);
    return removedSet ? removedSet.has(objectId) : false;
  }

  // Get all removed objects for a stage
  getRemovedObjects(stageId: string): string[] {
    const removedSet = this.removedObjects.get(stageId);
    return removedSet ? Array.from(removedSet) : [];
  }

  /** Every picked-up object, by stage. */
  getAllRemovedObjects(): Record<string, string[]> {
    return Object.fromEntries(
      [...this.removedObjects].map(([stageId, ids]) => [stageId, [...ids]]),
    );
  }

  /** Forget the picked-up objects and take these instead (loading). */
  replaceRemovedObjects(removed: Record<string, string[]>): void {
    this.removedObjects = new Map(
      Object.entries(removed).map(([stageId, ids]) => [stageId, new Set(ids)]),
    );
  }

  destroy(): void {
    this.cleanupCurrentStage();
    this.stageContainer.destroy();
    this.stages.clear();
    this.transitions.length = 0;
  }
}
