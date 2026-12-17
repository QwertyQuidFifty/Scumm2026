import { stageFloor } from "./stages/stageFloor";
import { isTouchUi, tapOutcome } from "./input/touch";
import { PREACHER_TREE } from "./dialogues/preacher";
import { shownName } from "./npcPresence";
import { walkInScene, walkInStart } from "./cutscene/walkIn";
import { OPENING_SCENE } from "./OpeningSequence";
import {
  createVoucherItem,
  VOUCHER_ITEM_ID,
  VOUCHER_PERKS,
  voucherFlag,
  type VoucherPerk,
} from "./items/voucher";
import { createMedsItem, MEDS_ITEM_ID } from "./items/meds";
import { giveReaction } from "./giving";
import {
  barDoorOutcome,
  BOUNCER_LET_IN_FLAG,
  BOUNCER_REFUSE_SCENE,
  BOUNCER_SCAN_SCENE,
} from "./scenes/bouncerDoor";
import { CHIP_FLAG, K7_ID, K7_VOUCHER_SCENE } from "./scenes/k7Voucher";
import {
  COURIER_FLAGS,
  COURIER_ID_SCENE,
  COURIER_ID_SCENE_ID,
  courierOverlays,
  CRATE_ID,
  crateScene,
  DRYER_SOCKET_ID,
  JOLT_EFFECT,
  JOLT_MS,
  k7RespiratorScene,
  k7StatusLine,
  PLUG_SCENE,
  PORT_AGAIN_SCENE,
  SAMPLE_BOWL_ID,
  sampleScene,
  SOCKET_LINES,
  socketOutcome,
} from "./scenes/courier";
import { COURIER_LATER_LOOKS } from "./scenes/courierResponses";
import { LOG_IN, VR_RESTROOM_STAGE_ID } from "./stages/vrRestroomStage";
import { jackFrame, JACK_SWAP_MS, type JackDirection } from "./effects/jackIn";
import { JackInOverlay } from "./effects/JackInOverlay";
import { VR_COURIER_TREE } from "./dialogues/vrCourier";
import { HAVEN_NEWBIE_TREE } from "./dialogues/havenNewbie";
import {
  LIGHTS_OUT_EFFECT,
  LIGHTS_OUT_MS,
  looverseScene,
} from "./scenes/looverse";
import { COUPLER_ITEM_ID, createCouplerItem } from "./items/coupler";
import { createRespiratorItem, RESPIRATOR_ITEM_ID } from "./items/respirator";
import { createParcelItem, DESTINATIONS, parcelItemId } from "./items/parcels";
import {
  JAKE_DELIVERIES_SCENE_ID,
  JAKE_JOB_SCENE,
  JAKE_JOB_SCENE_ID,
  jakeDeliveriesScene,
} from "./scenes/jakeJob";
import {
  runCutscene,
  type Cutscene,
  type CutsceneHost,
  type CutsceneScript,
  type Facing,
} from "./cutscene/Cutscene";
import { RESTROOM_VOICE_TREE } from "./dialogues/restroomVoice";
import { POST7_KEEPER_TREE } from "./dialogues/post7Keeper";
import { AmbientChatter } from "./AmbientChatter";
import { seedFrom } from "./IdleAnimation";
import type { AmbientSource } from "./Stage";
import { SHOPKEEPER_TREE } from "./dialogues/shopkeeper";
import { JAKE_TREE } from "./dialogues/jake";
import {
  NOT_LEAVING_LINE,
  OVERWORLD_STAGE_ID,
  TRAVEL_FLAG,
} from "./stages/overworldStage";
import { Camera } from "./navigation/camera";
import { PLAYER_WALK_SPEED } from "./navigation/walking";
import { gearKey, NO_GEAR } from "./sprites/playerGear";
import { FilthSteps } from "./scenes/looVFilth";
import {
  GEAR_FITTED_FLAG,
  MECH_STORE_STAGE_ID,
  k7FitScene,
  k7GreetingScene,
} from "./scenes/k7Greeting";
import {
  debugCommandFor,
  systemCommandFor,
  verbFor,
  type DebugCommand,
} from "./input/keymap";
import { createGoldenKeyItem, GOLDEN_KEY_ID } from "./items/goldenKey";
import {
  SAVE_GAME_ID,
  SAVE_VERSION,
  SaveError,
  type SavedGame,
} from "./save/saveFormat";
import { SaveStore } from "./save/SaveStore";
import { SaveMenu } from "./save/SaveMenu";
import { GnatLayer } from "./GnatLayer";
import {
  createDroneItem,
  createGnatItem,
  DRONE_ITEM_ID,
  GNAT_ITEM_ID,
} from "./items/gnat";
import {
  biteScene,
  FALLEN_GNAT_ID,
  DRONE_EFFECT,
  GNAT_FLAGS,
  GNAT_LINES,
  GNATS_ID,
  k7DroneScene,
  k7Says,
  LANDING,
  MAYA_DRONE_SCENE,
  MAYA_ID,
  takePill,
} from "./scenes/gnats";
import {
  MEDS_LEFT_FLAG,
  MEDS_WORN_OFF_LINE,
  MedsClock,
  druggedLook,
  medsLeftOnLoad,
  multiply,
} from "./scenes/medsEffect";
import { MAYA_DRONE_NODES, MAYA_DRONE_TOPICS } from "./dialogues/mayaDrone";
import { PassersByLayer } from "./PassersByLayer";
import { MapWalkersLayer } from "./MapWalkersLayer";
import { CursorLabel } from "./ui/CursorLabel";
import { PASSERS_BY } from "./passersByLines";
import type { PasserBy } from "./navigation/passersby";
import { Application, Sprite, Container, Graphics } from "pixi.js";
import { GameConfig, GameState, Position } from "./types";
import { AssetManager } from "./AssetManager";
import { SpriteGenerator, CharacterSprites } from "./SpriteGenerator";
import { InputManager } from "./InputManager";
import { ObjectManager } from "./ObjectManager";
import { CharacterController } from "./CharacterController";
import { ActionBar } from "./ActionBar";
import { CommandPanel, ActionType } from "./CommandPanel";
import { InteractiveObject } from "./InteractiveObject";
import { InventorySystem, InventoryItem } from "./InventorySystem";
import { ActionResponseSystem } from "./ActionResponseSystem";
import { SpeechBubble, speechAnchorY } from "./SpeechBubble";
import { reachFor } from "./ActionAnimation";
import { StageManager } from "./StageManager";
import { Stage, StageTransition } from "./Stage";
import { PerspectiveScaler } from "./PerspectiveScaler";
import { NPCManager } from "./NPCManager";
import { NPC } from "./NPC";
import { DepthManager } from "./DepthManager";
import {
  DialogueManager,
  DialogueTree,
  DialogueNode,
  DialogueResponse,
} from "./DialogueTree";
import { DialogueUI } from "./DialogueUI";
import { lightForFeet, lightingForStage } from "./effects/lighting";

/** How long a cutscene runs before touch players are offered Skip. */
const SKIP_BUTTON_DELAY_MS = 500;

export class Game {
  private app!: Application;
  private gameContainer!: HTMLElement;
  private scale: number = 1;
  private assetManager: AssetManager;
  private spriteGenerator: SpriteGenerator;
  private characterSprites?: CharacterSprites;
  private characterSprite?: Sprite;
  private inputManager?: InputManager;
  private objectManager: ObjectManager;
  private characterController?: CharacterController;
  private actionBar?: ActionBar;
  /** Where the pointer last hovered over the canvas (screen coordinates). */
  private lastHoverPosition?: Position;
  private commandPanel?: CommandPanel;
  private inventorySystem?: InventorySystem;
  private actionResponseSystem: ActionResponseSystem;
  private speechBubble?: SpeechBubble;
  private stageManager: StageManager;
  private perspectiveScaler: PerspectiveScaler;
  private npcManager: NPCManager;
  private depthManager?: DepthManager;
  private gameWorldContainer?: Container;
  /** Debug drawing of walkable area, obstacles and the current route (W key). */
  private navDebug?: Graphics;
  private lightDebug?: Graphics;
  /** The cutscene playing, if any (input is ignored; Esc skips it). */
  private cutscene: Cutscene | null = null;
  /** Ambient sound sources' schedules, by "stage:source". */
  private readonly ambientChatters = new Map<string, AmbientChatter>();
  /** Scrolls stages wider than the screen to follow the player. */
  private readonly camera = new Camera({ viewWidth: 1024 });
  private lastCameraTime = 0;
  /** Clips the scrolling world to the game area (wide stages only). */
  private worldMask?: Graphics;
  /** Hides the game area while a stage change builds the new scene. */
  private sceneCover?: Graphics;
  /** Lift the cover at the end of the next update. */
  private revealPending = false;
  /** A jack-in transition is playing. */
  private jacking = false;
  private dialogueManager: DialogueManager;
  private dialogueUI?: DialogueUI;

  // UI layout configuration
  private gameAreaWidth: number = 1024; // Original game area (unchanged)

  // Pending action system
  private pendingAction?: { action: ActionType; object: InteractiveObject };
  private pendingItemObjectAction?: {
    item: InventoryItem;
    object: InteractiveObject;
  };
  private pendingNPCAction?: {
    action: ActionType;
    npc: NPC;
    /** Set when giving: the item selected with Use. */
    item?: InventoryItem;
  };
  private wasCharacterMoving: boolean = false;
  private isPendingWalkActionColor: boolean = false;

  // Inventory item selection system
  private selectedInventoryItem?: InventoryItem;

  /** The gnats on the street. */
  private gnats?: GnatLayer;
  /** People walking along the street. */
  private passersBy?: PassersByLayer;
  private mapWalkers?: MapWalkersLayer;
  /** The drowsy meds working on him (see scenes/medsEffect.ts). */
  private readonly medsClock = new MedsClock();
  private lastMedsTime = performance.now();
  /** His feet on the LooV's smiley filth (see scenes/looVFilth.ts). */
  private readonly filthSteps = new FilthSteps();
  /** The gear the player's sprites show (see sprites/playerGear.ts). */
  private playerGearKey = gearKey(NO_GEAR);
  /** His double-vision ghost while drugged. */
  private medsEcho?: Sprite;
  /** A map's place names at the pointer. */
  private cursorLabel?: CursorLabel;
  private mapWalkerLooks?: Map<string, CharacterSprites>;
  /** The pointer was last over a passer-by (who may have moved on since). */
  private overPasserBy = false;
  /** A passer-by whose line is showing (it follows them as they walk). */
  private passerBySpeaking?: { id: number; line: string };

  // Saving and loading
  private readonly saveStore = new SaveStore(() => window.localStorage);
  private saveMenu?: SaveMenu;
  private menuButton?: HTMLButtonElement;
  /** Whether a game is being played (not the title screen). */
  private playing = false;
  /** Something worth keeping has happened: autosave when next possible. */
  private autosaveDue = false;
  private autosaveFailed = false;

  private readonly config: GameConfig = {
    gameWidth: 1230, // Original 1024 + 196px UI column + 10px right padding
    gameHeight: 808, // 768 + 40px for action bar above background
    backgroundColor: 0x000022,
    targetFPS: 60,
  };

  private gameState: GameState = {
    currentAction: "walk",
    isRunning: false,
    lastUpdateTime: 0,
  };

  constructor() {
    this.assetManager = new AssetManager();
    this.spriteGenerator = new SpriteGenerator();
    this.objectManager = new ObjectManager();
    this.actionResponseSystem = new ActionResponseSystem();
    this.npcManager = new NPCManager();
    this.stageManager = new StageManager(this.assetManager, this.objectManager);
    this.stageManager.setFlagCheck(
      (key) => this.dialogueManager.getFlag(key) === true,
    );
    this.stageManager.setNPCManager(this.npcManager);
    this.perspectiveScaler = new PerspectiveScaler();
    this.dialogueManager = new DialogueManager();
  }

  async initialize(): Promise<void> {
    await this.setupApplication();
    this.setupCanvas();
    this.setupInput();
    await this.loadAssets();
    this.setupCharacterSprites(); // Set up sprite generation BEFORE stages
    await this.initializeStages();
    this.setupCharacter();
    this.setupUI();
    this.setupPassersBy();
    this.setupGnats();
    this.setupSaving();
    this.startGameLoop();
    if (this.saveStore.hasAny()) this.saveMenu!.open("title");
    else this.startNewGame();
  }

  private async setupApplication(): Promise<void> {
    this.app = new Application();

    await this.app.init({
      width: this.config.gameWidth,
      height: this.config.gameHeight,
      backgroundColor: this.config.backgroundColor,
      antialias: false,
      resolution: 1,
      autoDensity: false,
    });

    this.gameContainer = document.getElementById("pixi-container")!;
    this.gameContainer.appendChild(this.app.canvas);

    // Create game world container for depth sorting
    this.gameWorldContainer = new Container();
    this.app.stage.addChild(this.gameWorldContainer);

    // Initialize depth manager
    this.depthManager = new DepthManager(this.gameWorldContainer);
  }

  private setupCanvas(): void {
    const canvas = this.app.canvas;

    canvas.style.imageRendering = "pixelated";
    canvas.style.imageRendering = "crisp-edges";
    canvas.style.display = "block";
    canvas.style.width = "1230px"; // Updated to match new canvas width with right padding
    canvas.style.height = "808px"; // Extended to accommodate action bar above background

    // Set up resize observer to handle responsive scaling
    this.setupResponsiveHandling();
  }

  private setupResponsiveHandling(): void {
    // Detect initial scale and set up resize observer for future changes
    this.updateUIScale();

    // Listen for window resize events to update scale
    window.addEventListener("resize", () => {
      this.updateUIScale();
    });
  }

  private updateUIScale(): void {
    // Get the current computed transform scale
    const container = document.getElementById("pixi-container");
    if (!container) return;

    const computedStyle = window.getComputedStyle(container);
    const transform = computedStyle.transform;

    let currentScale = 1;
    if (transform && transform !== "none") {
      const matrix = transform.match(/matrix\(([^)]+)\)/);
      if (matrix) {
        const values = matrix[1].split(",");
        currentScale = parseFloat(values[0]) || 1;
      }
    }

    // Store the current scale for use by UI components if needed
    this.scale = currentScale;

    // You can add logic here to adjust UI elements based on scale
    // For example, scaling font sizes or button sizes for very small screens
    if (currentScale <= 0.6) {
      // Mobile portrait - could adjust UI here if needed
      console.log(
        "Mobile portrait mode detected (scale: " + currentScale + ")",
      );
    } else if (currentScale <= 0.75) {
      // Mobile landscape / small tablet
      console.log(
        "Mobile landscape mode detected (scale: " + currentScale + ")",
      );
    } else if (currentScale <= 0.9) {
      // Large tablet
      console.log("Tablet mode detected (scale: " + currentScale + ")");
    } else {
      // Desktop
      console.log("Desktop mode detected (scale: " + currentScale + ")");
    }
  }

  private setupInput(): void {
    this.inputManager = new InputManager(
      this.app.canvas,
      this.config.gameWidth,
      this.config.gameHeight,
    );

    // Set up click handler
    this.inputManager.setClickCallback((position: Position) => {
      this.handleCanvasClick(position);
    });

    // A finger's taps: show first, then act (see input/touch)
    this.inputManager.setTapCallback((position: Position) => {
      this.handleCanvasTap(position);
    });

    // Set up right-click handler
    this.inputManager.setRightClickCallback((position: Position) => {
      this.handleCanvasRightClick(position);
    });

    // Set up keyboard handler
    this.inputManager.setKeyPressCallback((key: string) => {
      this.handleKeyPress(key);
    });

    // Set up hover handler
    this.inputManager.setHoverCallback((position: Position) => {
      this.lastHoverPosition = position;
      this.handleCanvasHover(position);
    });

    // Set up hover exit handler
    this.inputManager.setHoverExitCallback(() => {
      this.lastHoverPosition = undefined;
      this.handleCanvasHoverExit();
    });

    console.log("Input system initialized");
  }

  private async loadAssets(): Promise<void> {
    try {
      console.log("Loading assets...");
      await this.assetManager.loadAllAssets();
      console.log("Assets loaded successfully");
    } catch (error) {
      console.error("Failed to load assets:", error);
      throw error;
    }
  }

  private async initializeStages(): Promise<void> {
    // Initialize the stage system with predefined stages
    this.stageManager.initializeStages();

    // Set up depth managers BEFORE loading stage
    this.stageManager.setDepthManager(this.depthManager!);
    this.npcManager.setDepthManager(this.depthManager!);

    // Set up renderer for stage overlays
    this.stageManager.setRenderer(this.app.renderer);

    // Load the initial stage (cyberpunk street) into game world container
    const success = await this.stageManager.loadStage(
      "cyberpunk-street",
      this.gameWorldContainer!,
    );
    if (!success) {
      throw new Error("Failed to load initial stage");
    }

    // Add highlight container to game world (above background, below character)
    this.gameWorldContainer!.addChild(
      this.objectManager.getHighlightContainer(),
    );

    console.log("Stage system initialized and initial stage loaded");
    console.log(
      `Stage children after loading: ${this.app.stage.children.length}`,
    );
    this.app.stage.children.forEach((child, index) => {
      console.log(
        `  ${index}: ${child.constructor.name} (visible: ${child.visible}, alpha: ${child.alpha})`,
      );
    });
  }

  private setupCharacterSprites(): void {
    // Generate character sprites using the renderer
    this.characterSprites =
      this.spriteGenerator.generateCharacterSpritesWithRenderer(
        this.app.renderer,
      );

    // Set up NPC sprite generation system
    this.npcManager.setSpriteGenerator(this.spriteGenerator, this.app.renderer);

    // Generate and set basic NPC sprites as fallback
    const npcSprites = this.spriteGenerator.generateNPCSpritesWithRenderer(
      this.app.renderer,
      "basic",
    );
    this.npcManager.setNPCSprites(npcSprites);

    console.log("Character and NPC sprites initialized");
  }

  private setupCharacter(): void {
    // Create character sprite with idle animation initially
    this.characterSprite = new Sprite(this.characterSprites!.down.idle);

    // Set anchor to bottom center (0.5, 1.0) so sprite aligns naturally to ground
    this.characterSprite.anchor.set(0.5, 1.0);

    // Get current stage for character positioning
    const currentStage = this.stageManager.getCurrentStage();
    if (!currentStage) {
      throw new Error("No current stage available for character setup");
    }

    // Position character at stage start position
    // Sprite is now pre-scaled during generation, so no manual scaling needed here
    this.characterSprite.x = currentStage.characterStartPosition.x;
    this.characterSprite.y = currentStage.characterStartPosition.y;
    this.resetCamera(currentStage.backgroundWidth);

    // Register character sprite with depth manager
    this.depthManager!.registerSprite(
      "character",
      this.characterSprite,
      this.characterSprite.y,
      "character",
    );

    // Initialize character controller
    this.characterController = new CharacterController(
      this.characterSprite,
      this.characterSprites!,
    );

    // Play the player's talking animation while their own line is shown
    this.characterController.setSpeakingCheck(
      () =>
        !!this.speechBubble?.isShowing() &&
        this.speechBubble.getSpeaker() === "player",
    );

    // Set up depth manager callback for character movement
    this.characterController.setMoveCallback((position: Position) => {
      this.depthManager!.updateSpritePosition("character", position.y);
    });

    // Set up walkable area from current stage
    this.applyFloor(currentStage);
    this.characterController.setRoutes(currentStage.routes);

    // Set up interaction points from current stage
    if (currentStage.interactionPoints) {
      this.characterController.setInteractionPoints(
        currentStage.interactionPoints,
      );
    }

    // Set up perspective scaling for current stage
    this.perspectiveScaler.setPerspectiveConfig(currentStage.perspectiveScale);
    this.perspectiveScaler.setBaseScale(1); // Base scale (sprite is already pre-scaled)

    // Connect NPCManager with perspective scaler for automatic NPC scaling
    this.npcManager.setPerspectiveScaler(this.perspectiveScaler);

    this.characterController.setPerspective(currentStage.perspectiveScale);
    this.characterController.setMoveSpeed(
      currentStage.walkSpeed ?? PLAYER_WALK_SPEED,
    );
    this.npcManager.setWalkSettings(
      currentStage.perspectiveScale,
      currentStage.perspectiveMovement?.yMovementFactor ?? 1,
    );

    // Set up Y-axis movement factor for current stage
    if (currentStage.perspectiveMovement) {
      this.characterController.setYMovementFactor(
        currentStage.perspectiveMovement.yMovementFactor,
      );
    }

    // Create speech bubble (positioned above character)
    this.speechBubble = new SpeechBubble();
    this.app.stage.addChild(this.speechBubble);

    // Create dialogue UI
    this.dialogueUI = new DialogueUI(
      this.config.gameWidth,
      this.config.gameHeight,
    );
    this.dialogueUI.setOnResponseSelected((responseId: string) => {
      this.handleDialogueResponse(responseId);
    });
    this.app.stage.addChild(this.dialogueUI.getContainer());

    console.log(
      "Character sprite, controller, and speech bubble created and added to stage",
    );

    // Initialize dialogue trees
    this.initializeDialogueTrees();
  }

  private initializeDialogueTrees(): void {
    // Maya (Street Vendor) dialogue tree
    const MAYA_SKIN_ASKED = "maya_skin_asked";
    /** What you can raise with Maya, besides your skin. */
    const mayaTopics: DialogueResponse[] = [
      ...MAYA_DRONE_TOPICS,
      {
        id: "browse_tech",
        text: "What kind of tech are you selling?",
        nextNodeId: "maya_tech_catalog",
      },
      {
        id: "ask_about_key",
        text: "Is this your key I found on the ground over there?",
        nextNodeId: "maya_key_response",
        conditions: [{ type: "inventory", key: "golden-key" }],
      },
      {
        id: "not_buying",
        text: "Just browsing, thanks.",
        nextNodeId: "maya_browsing_response",
      },
    ];
    const mayaTree: DialogueTree = {
      npcId: "street-vendor",
      startNodeId: "maya_greeting",
      returnNodeId: "maya_hello", // the skin remark is for the first meeting
      nodes: {
        maya_greeting: {
          id: "maya_greeting",
          npcText:
            "Ooh, look at that skin. Full reboot? That kind of work must have cost a fortune. I'm Maya. Got some rare tech here, if you're buying.",
          responses: [
            {
              id: "ask_skin",
              text: "What's wrong with my skin?",
              nextNodeId: "maya_reboot",
              setFlag: { key: MAYA_SKIN_ASKED, value: true },
            },
            ...mayaTopics,
          ],
        },
        maya_hello: {
          id: "maya_hello",
          npcText: "Smoothskin's back! Still got rare tech, if you're buying.",
          responses: [
            {
              id: "ask_skin_later",
              text: "What did you mean about my skin?",
              nextNodeId: "maya_reboot",
              setFlag: { key: MAYA_SKIN_ASKED, value: true },
              conditions: [
                { type: "flag", key: MAYA_SKIN_ASKED, value: undefined },
              ],
            },
            ...mayaTopics,
          ],
        },
        ...MAYA_DRONE_NODES,
        maya_reboot: {
          id: "maya_reboot",
          npcText:
            "Nothing! Not a scar, not a port, not a tattoo. Somebody paid a fortune to turn you into nobody. Was it the polyester hair? It's the hair, isn't it.",
          responses: [
            {
              id: "hair_is_fine",
              text: "My hair is fine. It's always been this... shiny.",
              nextNodeId: "maya_shiny",
            },
          ],
        },
        maya_shiny: {
          id: "maya_shiny",
          npcText:
            "Course it has, smoothskin. Course it has. Anyway, don't trust the corpo suits - they'll sell you overpriced junk.",
          responses: [
            {
              id: "ask_corpo",
              text: "Why shouldn't I trust the corporations?",
              nextNodeId: "maya_corpo_warning",
            },
            {
              id: "browse_tech_after_reboot",
              text: "What kind of tech are you selling?",
              nextNodeId: "maya_tech_catalog",
            },
            {
              id: "not_buying_after_reboot",
              text: "Just browsing, thanks.",
              nextNodeId: "maya_browsing_response",
            },
          ],
        },
        maya_tech_catalog: {
          id: "maya_tech_catalog",
          npcText:
            "I've got data chips with real information, not the filtered corpo propaganda. Also some modified comm devices and scanner jammers.",
          responses: [
            {
              id: "buy_data_chip",
              text: "I'll take a data chip.",
              nextNodeId: "maya_sell_chip",
            },
            {
              id: "ask_jammers",
              text: "Tell me about those scanner jammers.",
              nextNodeId: "maya_jammer_info",
            },
            {
              id: "just_looking",
              text: "Let me think about it.",
              nextNodeId: undefined,
            },
          ],
        },
        maya_corpo_warning: {
          id: "maya_corpo_warning",
          npcText:
            "Corporations want to control information flow. They sell you 'smart' devices that spy on you, then charge you for the privilege.",
          responses: [
            {
              id: "agree_corpo_bad",
              text: "You're right to be suspicious.",
              nextNodeId: "maya_alliance",
            },
            {
              id: "defend_corpo",
              text: "Some corporate tech is pretty useful though.",
              nextNodeId: "maya_disagreement",
            },
            {
              id: "neutral_response",
              text: "I try to stay out of politics.",
              nextNodeId: "maya_tech_catalog",
            },
          ],
        },
        maya_sell_chip: {
          id: "maya_sell_chip",
          npcText:
            "Smart choice. This chip has real street intel - not the sanitized news feeds. That'll be 100 credits.",
          responses: [
            {
              id: "no_credits",
              text: "Ah. I don't have a single credit. Not one.",
              nextNodeId: "maya_no_credits",
            },
            {
              id: "too_expensive",
              text: "That's pretty steep.",
              nextNodeId: "maya_no_credits",
            },
          ],
        },
        maya_no_credits: {
          id: "maya_no_credits",
          npcText:
            "Street intel isn't charity, smoothskin. Come back when you can pay.",
          responses: [], // ends the conversation
        },
        maya_alliance: {
          id: "maya_alliance",
          npcText:
            "Finally, someone who gets it! Stick around the underground scene and you'll learn the real truth about this city.",
          responses: [
            {
              id: "want_to_help",
              text: "Maybe I can help with something.",
              nextNodeId: "maya_potential_job",
            },
            {
              id: "just_surviving",
              text: "I'm just trying to survive like everyone else.",
              nextNodeId: undefined,
            },
          ],
        },
        maya_potential_job: {
          id: "maya_potential_job",
          npcText:
            "Keep your ears open. Word gets around about people who might be interested in... freelance work. Check back with me later.",
          responses: [
            {
              id: "will_do",
              text: "I'll remember that.",
              nextNodeId: "maya_trust_response",
              setFlag: { key: "maya_trusts_player", value: true },
            },
          ],
        },
        maya_browsing_response: {
          id: "maya_browsing_response",
          npcText:
            "No problem. Come back if you change your mind about that tech.",
          responses: [], // No responses - dialogue ends after NPC speaks
        },
        maya_trust_response: {
          id: "maya_trust_response",
          npcText: "Good. I'll be in touch when something comes up.",
          responses: [], // No responses - dialogue ends after NPC speaks
        },
        maya_key_response: {
          id: "maya_key_response",
          npcText:
            "Wait... that's mine! I dropped it when I was setting up this morning. Thanks for finding it - you're honest. I could use someone like you for special jobs.",
          responses: [
            {
              id: "accept_trust",
              text: "What kind of special jobs?",
              nextNodeId: "maya_special_work",
            },
            {
              id: "just_returning_key",
              text: "Just glad I could help.",
              nextNodeId: "maya_key_thanks",
            },
          ],
        },
        maya_special_work: {
          id: "maya_special_work",
          npcText:
            "Data retrieval, corporate espionage... nothing too dangerous for someone with the right skills. Keep your ears open.",
          responses: [], // No responses - dialogue ends after NPC speaks
        },
        maya_key_thanks: {
          id: "maya_key_thanks",
          npcText: "Honesty's rare in this city. I'll remember this favor.",
          responses: [], // No responses - dialogue ends after NPC speaks
        },
      },
    };

    // Register the dialogue trees
    this.dialogueManager.registerDialogueTree(JAKE_TREE);
    this.dialogueManager.registerDialogueTree(mayaTree);
    this.dialogueManager.registerDialogueTree(SHOPKEEPER_TREE);
    this.dialogueManager.registerDialogueTree(RESTROOM_VOICE_TREE);
    this.dialogueManager.registerDialogueTree(POST7_KEEPER_TREE);
    this.dialogueManager.registerDialogueTree(VR_COURIER_TREE);
    this.dialogueManager.registerDialogueTree(HAVEN_NEWBIE_TREE);
    this.dialogueManager.registerDialogueTree(PREACHER_TREE);

    console.log("Dialogue trees initialized for Jake and Maya");
  }

  private setupUI(): void {
    // Create action bar (spans full width at top)
    this.actionBar = new ActionBar(this.config.gameWidth);
    this.actionBar.setPosition(0, 0);
    this.app.stage.addChild(this.actionBar.getContainer());

    // Place names at the pointer on a map, kept within the game area
    this.cursorLabel = new CursorLabel({
      x0: 0,
      y0: 40,
      x1: this.gameAreaWidth,
      y1: this.config.gameHeight,
    });
    this.app.stage.addChild(this.cursorLabel.text);

    // Calculate right-side UI positioning (in the black space to the right)
    const rightColumnX = this.gameAreaWidth + 10; // Original game area + padding
    const actionBarSpacing = 15; // Space between action bar and action buttons
    const sectionSpacing = 25; // Larger spacing between action buttons and inventory

    // Create command panel (positioned in right column, 2x3 grid)
    // Add space between action bar and buttons, align columns properly
    this.commandPanel = new CommandPanel();
    const commandPanelY = this.actionBar!.getHeight() + actionBarSpacing;
    this.commandPanel.setPosition(rightColumnX, commandPanelY);
    this.app.stage.addChild(this.commandPanel.getContainer());

    // Create inventory system (positioned below command panel, aligned columns)
    // Ensure left/right columns align between action buttons and inventory
    this.inventorySystem = new InventorySystem();
    const inventoryY =
      commandPanelY + this.commandPanel.getHeight() + sectionSpacing;
    this.inventorySystem.setPosition(rightColumnX, inventoryY);
    this.app.stage.addChild(this.inventorySystem.getContainer());

    // Set up event handlers
    this.commandPanel.setOnActionChange((action: ActionType) => {
      this.handleActionChange(action);
    });

    this.inventorySystem.setOnSlotClick(
      (slotIndex: number, item?: InventoryItem) => {
        this.handleInventoryClick(slotIndex, item);
      },
    );

    this.inventorySystem.setOnSlotHover(
      (slotIndex: number, item?: InventoryItem) => {
        this.handleInventoryHover(slotIndex, item);
      },
    );

    this.inventorySystem.setOnSlotHoverExit(() => {
      this.handleInventoryHoverExit();
    });

    console.log(
      "UI components positioned in right column with larger buttons/slots and better separation",
    );
  }

  private skipButton?: HTMLButtonElement;

  /** What the last tap with a finger picked out (see handleCanvasTap). */
  private armedTap: unknown;

  private handleCanvasClick(position: Position): void {
    // No input during cutscenes or behind the menu
    if (this.cutscene || this.saveMenu?.isOpen()) return;
    console.log(
      `Canvas clicked at game coordinates: (${position.x}, ${position.y})`,
    );

    // Check if dialogue is active and handle dialogue UI clicks
    if (this.dialogueManager.isDialogueActive()) {
      if (
        this.dialogueUI &&
        this.dialogueUI.handleClick(position.x, position.y)
      ) {
        return; // Dialogue UI handled the click
      }
      // Ignore other clicks during dialogue
      return;
    }
    // The panel (verbs and inventory) handles its own clicks. On a stage
    // wider than the screen, like the map, the panel's x is still on the
    // floor, so it must not count as a click there.
    if (this.isOnPanel(position)) return;
    position = this.toWorld(position);

    // Check if click hit an NPC first (NPCs have priority over objects)
    const clickedNPC = this.npcManager.getNPCAtPosition(position.x, position.y);

    // Check if click hit an interactive object
    const clickedObject = this.objectManager.getObjectAtPosition(
      position.x,
      position.y,
    );

    // A passer-by answers on the move; the player stays put. (With Walk
    // selected they are ignored, so they never get in the way.)
    const passerBy =
      clickedNPC || this.gameState.currentAction === "walk"
        ? undefined
        : this.passersBy?.at(position.x, position.y);
    if (passerBy) {
      this.botherPasserBy(passerBy, this.gameState.currentAction as ActionType);
      return;
    }

    // Use the meds on himself: take one
    if (
      !clickedNPC &&
      this.selectedInventoryItem?.id === MEDS_ITEM_ID &&
      this.isOnPlayer(position)
    ) {
      this.takeMeds();
      return;
    }

    if (clickedNPC && this.characterController) {
      // Handle NPC interaction (with an item selected, that's giving it)
      this.handleNPCClick(clickedNPC, this.selectedInventoryItem);
    } else if (clickedObject && this.characterController) {
      // Check if we have a selected inventory item for "use with" functionality
      if (this.selectedInventoryItem) {
        console.log(
          `Using ${this.selectedInventoryItem.name} with ${clickedObject.name}`,
        );

        // Move character to object and then use the item with it
        const success = this.characterController.moveToObject(clickedObject);

        if (success) {
          // Flash action bar pink when object is clicked
          if (this.actionBar) {
            this.actionBar.flashPink();
          }

          // Store the pending item-object combination action
          this.setPendingItemObjectAction(
            this.selectedInventoryItem,
            clickedObject,
          );
        } else {
          console.log(`Cannot reach object: ${clickedObject.name}`);
        }
        return;
      }

      let actionToExecute = this.gameState.currentAction;

      // SCUMM behavior: left-click on different object while locked defaults to Walk
      if (this.pendingAction && this.actionBar?.isInteractionLocked()) {
        console.log(
          "Left-click on different object while locked: cancelling pending action and defaulting to Walk",
        );
        this.pendingAction = undefined;
        actionToExecute = "walk";

        // Revert action bar and game state to walk
        if (this.actionBar) {
          this.actionBar.unlockFromInteraction();
          this.actionBar.revertColor();
        }
        this.revertToWalkAction();
      }

      console.log(
        `Clicked on object: ${clickedObject.name} with action: ${actionToExecute}`,
      );

      // Move character to interaction point near the object for all actions
      const success = this.characterController.moveToObject(clickedObject);

      if (success) {
        console.log(`Moving to ${actionToExecute} with: ${clickedObject.name}`);

        // Flash action bar pink when object is clicked
        if (this.actionBar) {
          // SCUMM behavior: unlock any previous interaction before starting new one
          this.actionBar.unlockFromInteraction();
          this.actionBar.flashPink();
          // SCUMM behavior: lock action bar during interaction (no hover updates)
          this.actionBar.lockForInteraction();
        }

        // Store the pending action to execute when movement completes
        this.setPendingAction(actionToExecute as ActionType, clickedObject);
      } else {
        console.log(`Cannot reach object: ${clickedObject.name}`);
      }
    } else if (this.characterController) {
      // Left-click on empty area: cancel any pending action and walk there
      if (this.pendingAction) {
        console.log(
          "Cancelling pending action due to left-click on empty area",
        );
        this.pendingAction = undefined;

        // SCUMM behavior: unlock and revert action bar when cancelling
        if (this.actionBar) {
          this.actionBar.unlockFromInteraction();
          this.actionBar.revertColor();
        }

        // Revert to walk action
        this.revertToWalkAction();
      }

      // Now execute the walk action
      const success = this.characterController.moveTo(position.x, position.y);

      if (success) {
        console.log("Moving character to clicked position");

        // Flash action bar pink when walking to empty area
        if (this.actionBar) {
          this.actionBar.flashPink();
          this.isPendingWalkActionColor = true;
        }
      } else {
        console.log("Cannot move to that position - outside walkable area");
      }
    }
  }

  /**
   * A tap with a finger (see input/touch): with Walk selected, the first
   * tap on something shows what it is, and a second tap on it does its
   * default action. Otherwise it's a click.
   */
  private handleCanvasTap(position: Position): void {
    const busy =
      this.cutscene ||
      this.saveMenu?.isOpen() ||
      this.dialogueManager.isDialogueActive() ||
      this.isOnPanel(position);
    if (busy) {
      this.armedTap = undefined;
      this.handleCanvasClick(position);
      return;
    }
    const world = this.toWorld(position);
    const npc = this.npcManager.getNPCAtPosition(world.x, world.y);
    const object = npc
      ? undefined
      : this.objectManager.getObjectAtPosition(world.x, world.y);
    const target =
      npc ?? object ?? this.passersBy?.at(world.x, world.y) ?? undefined;
    const outcome = tapOutcome(
      this.armedTap,
      target,
      this.gameState.currentAction !== "walk" || !!this.selectedInventoryItem,
      object?.defaultAction === "walk",
    );
    this.armedTap = outcome === "arm" ? target : undefined;
    if (outcome === "arm") this.handleCanvasHover(position);
    else if (outcome === "act") this.handleCanvasRightClick(position);
    else this.handleCanvasClick(position);
  }

  private handleCanvasRightClick(position: Position): void {
    if (this.cutscene || this.saveMenu?.isOpen()) return;
    // Disable right-click default actions during dialogue
    if (this.dialogueManager.isDialogueActive()) {
      return;
    }

    // On the panel, only the inventory counts (see handleCanvasClick).
    const onPanel = this.isOnPanel(position);
    position = this.toWorld(position);
    console.log(
      `Canvas right-clicked at game coordinates: (${position.x}, ${position.y})`,
    );

    // Check if right-click hit an NPC first
    const clickedNPC = onPanel
      ? undefined
      : this.npcManager.getNPCAtPosition(position.x, position.y);

    // Check if right-click hit an interactive object
    const clickedObject = onPanel
      ? undefined
      : this.objectManager.getObjectAtPosition(position.x, position.y);

    const passerBy =
      clickedNPC || onPanel
        ? undefined
        : this.passersBy?.at(position.x, position.y);
    if (passerBy) {
      this.botherPasserBy(passerBy, "talk");
      return;
    }

    if (clickedNPC && this.characterController) {
      console.log(
        `Right-clicked on NPC: ${clickedNPC.getName()} with default action: ${clickedNPC.getDefaultAction()}`,
      );

      // Execute the default action on NPC
      this.executeDefaultNPCAction(
        clickedNPC.getDefaultAction() as ActionType,
        clickedNPC,
      );
    } else if (clickedObject && this.characterController) {
      console.log(
        `Right-clicked on object: ${clickedObject.name} with default action: ${clickedObject.defaultAction}`,
      );

      // Execute the default action
      this.executeDefaultAction(clickedObject.defaultAction, clickedObject);
    } else {
      // Check if right-click hit the UI area (inventory)
      const uiAreaStartX = this.gameAreaWidth + 10;
      if (position.x >= uiAreaStartX && this.inventorySystem) {
        // Check if we hit an inventory item (this is a simplified check)
        // For now, right-click on inventory is disabled - can be implemented later
        const hoveredSlot = this.getInventorySlotAtPosition();
        if (hoveredSlot !== undefined) {
          const item = this.inventorySystem.getItem(hoveredSlot);
          if (item) {
            console.log(
              `Right-clicked on inventory item: ${item.name} with default action: ${item.defaultAction}`,
            );
            this.executeDefaultInventoryAction(item.defaultAction, item);
          }
        }
      }
    }
  }

  private handleKeyPress(key: string): void {
    console.log(`Key pressed: ${key}`);

    // The menu and cutscenes only take Esc: back out, or skip.
    const escape = systemCommandFor(key) === "skipOrMenu";
    if (this.saveMenu?.isOpen()) {
      if (escape) this.saveMenu.back();
      return;
    }
    if (this.cutscene) {
      if (escape) this.cutscene.skip();
      return;
    }
    if (escape) {
      this.openMenu();
      return;
    }

    // Handle dialogue UI input first
    if (this.dialogueUI && this.dialogueUI.handleKeyInput(key)) {
      return; // Dialogue UI consumed the input
    }

    const debug = debugCommandFor(key);
    if (debug) {
      this.runDebugCommand(debug);
      return;
    }

    const action = verbFor(key);
    if (action && this.commandPanel) {
      // Update the command panel selection and trigger action change
      this.commandPanel.setSelectedAction(action);
      this.handleActionChange(action);
      // The mouse hasn't moved, so redo the hover to keep what's under it
      // in the action bar ("Look at restroom door", not just "Look at").
      if (this.lastHoverPosition)
        this.handleCanvasHover(this.lastHoverPosition);

      console.log(`Keyboard shortcut: ${key.toUpperCase()} -> ${action}`);
    }
  }

  /** Debug and testing tools (Shift+letter; see input/keymap.ts). */
  private runDebugCommand(command: DebugCommand): void {
    switch (command) {
      case "navDebug":
        this.toggleNavDebug();
        return;
      case "lightDebug":
        this.toggleLightDebug();
        return;
      case "moveRandomNpc":
        if (this.npcManager.moveRandomNPC()) {
          console.log("Random NPC movement started");
        } else {
          console.log("No NPCs available for movement");
        }
        return;
      case "moveMaya":
        if (this.npcManager.moveNPCTo("street-vendor", 500, 650)) {
          console.log("Maya is moving to (500, 650)");
        } else {
          console.log("Could not move Maya");
        }
        return;
      case "moveBouncer":
        if (this.npcManager.moveNPCTo("bouncer", 600, 680)) {
          console.log("The bouncer is moving to (600, 680)");
        } else {
          console.log("Could not move the bouncer");
        }
        return;
      case "dialogueFlags":
        console.log(
          "Current dialogue flags:",
          this.dialogueManager.getAllFlags(),
        );
        return;
    }
  }

  private handleCanvasHover(position: Position): void {
    this.cursorLabel?.hide();
    if (this.cutscene) return;
    // Disable hover actions and action bar changes during dialogue
    if (this.dialogueManager.isDialogueActive()) {
      return;
    }

    // Don't handle canvas hover for UI area (inventory/command panel area)
    // UI area starts at gameAreaWidth + 10
    const uiAreaStartX = this.gameAreaWidth + 10;
    if (position.x >= uiAreaStartX) {
      return; // Let inventory/command panel handle their own hover events
    }
    const screen = position;
    position = this.toWorld(position);

    // Check for NPCs first (they have priority over objects for hover)
    const hoveredNPC = this.npcManager.getNPCAtPosition(position.x, position.y);

    // Update object hover states and highlighting (only if no NPC is hovered)
    const hoveredObject = hoveredNPC
      ? undefined
      : this.objectManager.updateHover(position);

    // On a map, a place's name sits just above the pointer
    if (
      hoveredObject &&
      this.cursorLabel &&
      this.stageManager.getCurrentStage()?.placeNamesAtCursor
    ) {
      this.app.stage.addChild(this.cursorLabel.text); // on top
      this.cursorLabel.show(hoveredObject.name, screen.x, screen.y);
    }

    // Update cursor based on what's under the mouse
    if (this.inputManager) {
      if (hoveredNPC || hoveredObject) {
        this.inputManager.setCursor("pointer");
      } else {
        this.inputManager.setCursor("crosshair");
      }
    }

    // Passers-by only matter to the other verbs: walking ignores them.
    const passerBy =
      hoveredNPC || this.gameState.currentAction === "walk"
        ? undefined
        : this.passersBy?.at(position.x, position.y);
    this.overPasserBy = passerBy !== undefined;
    if (passerBy) {
      this.objectManager.clearHover();
      this.inputManager?.setCursor("pointer");
    }

    // Update action bar text and highlight default actions
    if (this.actionBar && this.commandPanel) {
      if (passerBy) {
        const { name } = PASSERS_BY[passerBy.type];
        this.commandPanel.setDefaultActionHighlight("talk");
        if (this.selectedInventoryItem) {
          this.actionBar.updateText(
            `Use ${this.selectedInventoryItem.name.toLowerCase()} with ${name}`,
          );
        } else {
          this.actionBar.showObjectHover(name);
        }
      } else if (hoveredNPC) {
        // Handle NPC hover
        this.commandPanel.setDefaultActionHighlight(
          hoveredNPC.getDefaultAction() as ActionType,
        );

        // If we have a selected inventory item, append the NPC name to "Use X with"
        if (this.selectedInventoryItem) {
          this.actionBar.updateText(
            `Use ${this.selectedInventoryItem.name.toLowerCase()} with ${this.npcName(hoveredNPC)}`,
          );
        } else {
          this.actionBar.showObjectHover(this.npcName(hoveredNPC));
        }
      } else if (hoveredObject) {
        // Handle object hover
        this.commandPanel.setDefaultActionHighlight(
          hoveredObject.defaultAction,
        );

        // If we have a selected inventory item, append the object name to "Use X with"
        if (this.selectedInventoryItem) {
          this.actionBar.updateText(
            `Use ${this.selectedInventoryItem.name.toLowerCase()} with ${hoveredObject.name}`,
          );
        } else {
          this.actionBar.showObjectHover(hoveredObject.name);
        }
      } else {
        // Clear default action highlighting when not hovering any object or NPC
        this.commandPanel.clearDefaultActionHighlight();

        // If we have a selected inventory item, show "Use X with" when not hovering anything
        if (this.selectedInventoryItem) {
          this.actionBar.updateText(
            `Use ${this.selectedInventoryItem.name.toLowerCase()} with`,
          );
        } else {
          this.actionBar.showDefaultText();
        }
      }
    }
  }

  private handleCanvasHoverExit(): void {
    this.cursorLabel?.hide();
    // Disable hover exit actions during dialogue
    if (this.dialogueManager.isDialogueActive()) {
      return;
    }

    // Clear object hover states
    this.objectManager.clearHover();

    // Clear default action highlighting
    if (this.commandPanel) {
      this.commandPanel.clearDefaultActionHighlight();
    }

    // Reset cursor when mouse leaves canvas
    if (this.inputManager) {
      this.inputManager.setCursor("default");
    }

    // Reset action bar to default text, but preserve "Use X with" if item is selected
    if (this.actionBar) {
      if (this.selectedInventoryItem) {
        // Keep showing "Use X with" text (without object name when cursor leaves canvas)
        this.actionBar.updateText(
          `Use ${this.selectedInventoryItem.name.toLowerCase()} with`,
        );
      } else {
        this.actionBar.showDefaultText();
      }
    }
  }

  private handleActionChange(action: ActionType): void {
    // Update game state
    this.gameState.currentAction = action;

    // Clear any selected inventory item when action changes
    if (this.selectedInventoryItem) {
      this.selectedInventoryItem = undefined;
      console.log("Cleared selected inventory item due to action change");
    }

    // Update action bar to reflect new action
    if (this.actionBar) {
      this.actionBar.setAction(action);
    }

    console.log(`Current action changed to: ${action}`);
  }

  private handleNPCClick(npc: NPC, item?: InventoryItem): void {
    const currentAction = this.gameState.currentAction;
    console.log(
      `Clicked on NPC: ${npc.getName()} with action: ${currentAction}`,
    );

    // Someone at work stops and turns to the player, so the spot to stand
    // on is where they now are.
    npc.attend(performance.now());

    // Move character to NPC's interaction point
    const interactionPoint = npc.getInteractionPoint();

    const success = this.characterController?.moveTo(
      interactionPoint.x,
      interactionPoint.y,
    );

    if (success) {
      console.log(`Moving to interact with NPC: ${npc.getName()}`);

      // Flash action bar pink when NPC is clicked
      if (this.actionBar) {
        this.actionBar.flashPink();
      }

      // Store the pending NPC interaction to execute when movement completes
      this.setPendingNPCAction(npc, currentAction, item);
    } else {
      console.log(`Cannot reach NPC: ${npc.getName()}`);
    }
  }

  private async executePendingNPCAction(): Promise<void> {
    if (!this.pendingNPCAction) return;

    const { action, npc, item } = this.pendingNPCAction;
    console.log(`Executing pending NPC action: ${action} on ${npc.getName()}`);

    // Revert action bar color when we arrive at the NPC
    if (this.actionBar) {
      this.actionBar.revertColor();
    }

    // Turn to face the NPC before interacting with them
    this.characterController?.faceTowards(npc.getPosition());

    // Execute the NPC interaction: giving, if an item was selected
    if (item) {
      this.selectedInventoryItem = undefined;
      this.giveItem(npc, item);
    } else {
      this.handleNPCInteraction(npc, action);
    }

    // Clear the pending NPC action
    this.pendingNPCAction = undefined;

    // Revert to walk action after executing the action
    this.revertToWalkAction();
  }

  private handleNPCInteraction(npc: NPC, action: string): void {
    switch (action) {
      case "talk": {
        // Try to start dialogue tree first
        if (this.startDialogueTree(npc)) {
          console.log(`Started dialogue tree with ${npc.getName()}`);
          return;
        }

        // Fallback to simple dialogue system if no tree
        const dialogueResult = this.npcManager.getNPCDialogue(npc.getId());
        if (dialogueResult.dialogue) {
          if (this.speechBubble && dialogueResult.position) {
            this.speechBubble.showSpeech(dialogueResult.dialogue);
            this.speechBubble.positionAboveCharacter(
              dialogueResult.position.x,
              dialogueResult.position.y,
              this.config.gameHeight,
            );
          }

          // Start talking animation
          npc.startTalking();
          setTimeout(() => npc.stopTalking(), 3000);

          console.log(
            `NPC ${npc.getName()} says: "${dialogueResult.dialogue}"`,
          );
        } else {
          // Final fallback
          const fallbackText = `Hello there! I'm ${npc.getName()}.`;
          if (this.speechBubble) {
            const position = npc.getSpeechBubblePosition();
            this.speechBubble.showSpeech(fallbackText);
            this.speechBubble.positionAboveCharacter(
              position.x,
              position.y,
              this.config.gameHeight,
            );
          }
          console.log(`NPC ${npc.getName()} says: "${fallbackText}"`);
        }
        break;
      }

      case "look": {
        const description = npc.getDescription();
        const position = npc.getSpeechBubblePosition();

        if (this.speechBubble) {
          this.speechBubble.showSpeech(description);
          this.speechBubble.positionAboveCharacter(
            position.x,
            position.y,
            this.config.gameHeight,
          );
        }
        console.log(`NPC ${npc.getName()}: ${description}`);
        break;
      }

      case "walk": {
        // Walk actions on NPCs should do nothing (no speech, no error)
        break;
      }

      default: {
        const errorText = `I can't ${action} with ${this.npcName(npc)}.`;
        const errorPosition = npc.getSpeechBubblePosition();

        if (this.speechBubble) {
          this.speechBubble.showSpeech(errorText);
          this.speechBubble.positionAboveCharacter(
            errorPosition.x,
            errorPosition.y,
            this.config.gameHeight,
          );
        }
        console.log(errorText);
        break;
      }
    }
  }

  // Handle dialogue response selection
  private handleDialogueResponse(responseId: string): void {
    if (!this.dialogueManager.isDialogueActive()) {
      return;
    }

    // Hide current response options immediately
    if (this.dialogueUI) {
      this.dialogueUI.hideResponses();
    }

    // Get the selected response text before processing
    const currentNode = this.dialogueManager.getCurrentNode();
    const selectedResponse = currentNode?.responses.find(
      (r) => r.id === responseId,
    );

    if (selectedResponse && this.speechBubble && this.characterSprite) {
      // Show player character saying their selected response (white text)
      this.showPlayerSpeech(selectedResponse.text, 1500, 0xffffff); // White text, 1.5 seconds

      // Wait for player speech to finish, then process the NPC response
      setTimeout(() => {
        this.processDialogueResponse(responseId);
      }, 1500);
    } else {
      // Fallback if no response found - process immediately
      this.processDialogueResponse(responseId);
    }
  }

  // Process the actual dialogue response after player has spoken
  private processDialogueResponse(responseId: string): void {
    // Get current inventory for condition checking
    const inventoryItems = this.inventorySystem?.getAllItems() || [];
    const inventorySet = new Set(inventoryItems.map((item) => item.id));

    // A response can end the conversation with a scene.
    const sceneId = this.dialogueManager
      .getCurrentNode()
      ?.responses.find((r) => r.id === responseId)?.scene;

    // Process the response
    const nextNode = this.dialogueManager.chooseResponse(
      responseId,
      inventorySet,
    );

    const scene = sceneId ? this.dialogueScenes[sceneId] : undefined;
    if (scene) {
      this.endDialogue();
      void this.playCutscene(scene());
    } else if (nextNode) {
      // Continue dialogue with next node (NPC response)
      this.showDialogueNode(nextNode);
    } else {
      // No next node - end dialogue immediately
      this.endDialogue();
    }
  }

  // Start dialogue tree with an NPC
  private startDialogueTree(npc: NPC): boolean {
    const npcPosition = npc.getSpeechBubblePosition();
    const dialogueNode = this.dialogueManager.startDialogue(
      npc.getId(),
      npcPosition,
    );

    if (dialogueNode) {
      this.showDialogueNode(dialogueNode);
      return true;
    }

    return false;
  }

  // Show a dialogue node (NPC text + response options)
  private showDialogueNode(node: DialogueNode): void {
    const state = this.dialogueManager.getCurrentState();

    // Disable UI when dialogue starts
    if (this.commandPanel) {
      this.commandPanel.setDisabled(true);
    }
    if (this.inventorySystem) {
      this.inventorySystem.setDisabled(true);
    }
    if (this.actionBar) {
      this.actionBar.setDisabled(true);
    }

    // Calculate display time based on text length
    const displayTime = this.calculateDialogueDisplayTime(node.npcText);

    // Show NPC text in speech bubble with calculated display time (green text)
    if (this.speechBubble && state.npcPosition) {
      // The tree's own colour (e.g. a voice behind a door), else NPC green.
      const color = state.currentTree?.textColor ?? 0x00ff00;
      this.speechBubble.showSpeech(node.npcText, displayTime, color);
      this.speechBubble.positionAboveCharacter(
        state.npcPosition.x,
        state.npcPosition.y,
        this.config.gameHeight,
      );
    }

    // Start NPC talking animation
    if (state.npcId) {
      const npc = this.npcManager.getNPCForDialogue(state.npcId);
      if (npc) {
        npc.startTalking();
      }
      this.stageManager.setSpeaker(state.npcId);
    }

    console.log(`Showing dialogue: "${node.npcText}" for ${displayTime}ms`);

    // Show response options after delay, or end dialogue if no responses
    setTimeout(() => {
      // Get current inventory for condition checking
      const inventoryItems = this.inventorySystem?.getAllItems() || [];
      const inventorySet = new Set(inventoryItems.map((item) => item.id));
      const availableResponses =
        this.dialogueManager.getAvailableResponses(inventorySet);

      if (availableResponses.length === 0) {
        // No responses available - this is a final dialogue node, end the dialogue
        this.endDialogue();
        return;
      }

      if (this.dialogueUI && this.dialogueManager.isDialogueActive()) {
        // Hide speech bubble and show response options simultaneously
        if (this.speechBubble) {
          this.speechBubble.hideSpeech();
        }
        this.dialogueUI.setBoxed(
          this.stageManager.getCurrentStage()?.lightBackground === true,
        );
        this.dialogueUI.showResponses(availableResponses);
        console.log(`Showing ${availableResponses.length} response options`);
      }

      // Stop NPC talking animation
      if (state.npcId) {
        const npc = this.npcManager.getNPCForDialogue(state.npcId);
        if (npc) {
          npc.stopTalking();
        }
      }
      this.stageManager.setSpeaker(undefined);
    }, displayTime);
  }

  // Calculate dialogue display time based on text length
  private calculateDialogueDisplayTime(text: string): number {
    // Base time of 0.8 seconds, plus 40ms per character (20% faster than before)
    const baseTime = 800;
    const timePerChar = 40;
    const calculatedTime = baseTime + text.length * timePerChar;

    // Minimum 1.6 seconds, maximum 6.4 seconds (20% faster than before)
    return Math.max(1600, Math.min(6400, calculatedTime));
  }

  // End dialogue and restore normal game state
  private endDialogue(): void {
    // Re-enable UI when dialogue ends
    if (this.commandPanel) {
      this.commandPanel.setDisabled(false);
    }
    if (this.inventorySystem) {
      this.inventorySystem.setDisabled(false);
    }
    if (this.actionBar) {
      this.actionBar.setDisabled(false);
    }

    // Hide dialogue UI
    if (this.dialogueUI) {
      this.dialogueUI.hide();
    }

    // Hide speech bubble
    if (this.speechBubble) {
      this.speechBubble.hideSpeech();
    }

    // Stop NPC talking animation
    const state = this.dialogueManager.getCurrentState();
    if (state.npcId) {
      const npc = this.npcManager.getNPCForDialogue(state.npcId);
      if (npc) {
        npc.stopTalking();
        // Give the conversation room before any muttering starts again.
        npc.postponeChatter(performance.now());
      }
    }

    this.stageManager.setSpeaker(undefined);

    // Talking to something that makes noises quiets it for a while too.
    for (const { source, chatter } of this.stageAmbientSources()) {
      if (source.id === state.npcId) chatter.postpone(performance.now());
    }

    // End dialogue in manager
    this.dialogueManager.endDialogue();
    this.autosaveDue = true;

    console.log("Dialogue ended, game controls restored");
  }

  private handleGetAction(object: InteractiveObject): void {
    // Handle pickup action for specific objects
    if (
      object.id === "golden-key" &&
      this.stageManager.getKeySprite() &&
      this.inventorySystem
    ) {
      // Create inventory item for the key
      const keyItem = createGoldenKeyItem();

      // Try to add to inventory
      const success = this.inventorySystem.addItem(keyItem);

      if (success) {
        // Remove visual sprite from scene using stage manager
        this.stageManager.removeKeySprite();

        // Remove interactive object from object manager
        this.objectManager.removeObject("golden-key");

        // Mark object as permanently removed from current stage
        const currentStage = this.stageManager.getCurrentStage();
        if (currentStage) {
          this.stageManager.markObjectAsRemoved(currentStage.id, "golden-key");
        }

        this.autosaveDue = true;
        console.log("Golden key picked up and added to inventory");
      } else {
        console.log("Cannot pick up key - inventory is full");
      }
    } else {
      console.log(`Cannot get ${object.name} - not a pickupable item`);
    }
  }

  /**
   * Change stage behind a black cover, so the new scene appears all at
   * once: the background, overlays, NPCs and the player at their new
   * places, scales and lighting. Building it takes several frames (and
   * longer on phones); without the cover those frames showed it piece by
   * piece. The cover lifts after the first update of the finished scene.
   */
  private async handleStageTransition(
    transition: StageTransition,
  ): Promise<void> {
    if (transition.jack)
      return this.jackTransition(transition, transition.jack);
    this.coverScene();
    try {
      await this.performStageTransition(transition);
    } finally {
      this.revealPending = true;
    }
    if (this.walkIn(transition)) return;
    this.greetOnArrival();
  }

  /** Is a story flag set? */
  private hasFlag = (key: string): boolean =>
    this.dialogueManager.getFlag(key) === true;

  /** The stage's floor, switched by story flags (see stages/stageFloor). */
  private applyFloor(stage: Stage): void {
    const floor = stageFloor(stage, this.hasFlag);
    this.characterController?.setWalkableArea(floor.walkableArea);
    this.characterController?.setObstacles(floor.obstacles);
  }

  /** What the player calls someone: their name once they've talked. */
  private npcName(npc: NPC): string {
    return shownName(
      {
        id: npc.getId(),
        name: npc.getName(),
        unknownName: npc.getUnknownName(),
      },
      (key) => this.dialogueManager.getFlag(key) === true,
    );
  }

  /**
   * Walk the player the last few steps into the new room, if the way in
   * says so. They're put at the start before the room is shown.
   */
  private walkIn(transition: StageTransition): boolean {
    const from = walkInStart(transition);
    if (!from || !transition.targetPosition) return false;
    void this.playCutscene(
      walkInScene(from, transition.targetPosition, transition.targetFacing),
    );
    return true;
  }

  /** Walking into the Mech Store with something to redeem, K-7 speaks up. */
  private greetOnArrival(): void {
    if (this.stageManager.getCurrentStage()?.id !== MECH_STORE_STAGE_ID) return;
    const has = (id: string) => this.inventorySystem?.hasItem(id) ?? false;
    const scene = k7GreetingScene(this.voucherRedeemed(), {
      respirator: has(RESPIRATOR_ITEM_ID),
      drone: has(DRONE_ITEM_ID),
    });
    void this.playThenFit(scene);
  }

  /**
   * Play a scene (if any), then, if that completed the voucher, K-7 fits
   * the respirator and drone on him.
   */
  private async playThenFit(scene?: CutsceneScript): Promise<void> {
    if (scene) await this.playCutscene(scene);
    const fit = k7FitScene(
      this.voucherRedeemed(),
      this.dialogueManager.getFlag(GEAR_FITTED_FLAG) === true,
    );
    if (fit) await this.playCutscene(fit);
  }

  /**
   * A stage change behind the glitchy jack-in effect: the scene breaks up,
   * the stage swaps under full dark, then the new one appears. Controls
   * are off throughout.
   */
  private async jackTransition(
    transition: StageTransition,
    direction: JackDirection,
  ): Promise<void> {
    const overlay = new JackInOverlay(
      this.gameAreaWidth,
      this.config.gameHeight,
    );
    this.jacking = true;
    this.setControlsEnabled(false);
    this.app.stage.addChild(overlay.container);
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    try {
      let start = performance.now();
      let swapped = false;
      for (;;) {
        await frame();
        const t = performance.now() - start;
        const f = jackFrame(direction, swapped ? Math.max(t, JACK_SWAP_MS) : t);
        if (f.swapped && !swapped) {
          overlay.draw(jackFrame(direction, JACK_SWAP_MS - 1));
          await this.performStageTransition(transition);
          swapped = true;
          start = performance.now() - JACK_SWAP_MS; // loading doesn't eat the reveal
          continue;
        }
        overlay.draw(f);
        if (f.done) break;
      }
    } finally {
      overlay.destroy();
      this.jacking = false;
      this.setControlsEnabled(true);
      this.autosaveDue = true;
    }
  }

  /** Black out the game area (not the verb and inventory panel). */
  private coverScene(): void {
    if (!this.sceneCover) {
      this.sceneCover = new Graphics()
        .rect(0, 0, this.gameAreaWidth, this.config.gameHeight)
        .fill(0x000000);
      this.sceneCover.eventMode = "static"; // swallow clicks while covered
    }
    this.app.stage.addChild(this.sceneCover); // (re)added on top
    this.sceneCover.visible = true;
    this.revealPending = false;
  }

  private async performStageTransition(
    transition: StageTransition,
  ): Promise<void> {
    if (!this.characterController || !this.characterSprite) {
      console.error(
        "Cannot perform stage transition - character not initialized",
      );
      return;
    }

    console.log(`Transitioning to stage: ${transition.toStageId}`);

    // Perform the stage transition
    const result = await this.stageManager.transitionToStage(
      transition.toStageId,
      this.gameWorldContainer!,
      transition.targetPosition,
    );

    if (!result.success || !result.stage || !result.characterPosition) {
      console.error("Stage transition failed");
      return;
    }

    // Update character position and notify depth manager
    this.characterSprite.x = result.characterPosition.x;
    this.characterSprite.y = result.characterPosition.y;
    if (transition.targetFacing) this.facePlayer(transition.targetFacing);
    this.resetCamera(result.stage.backgroundWidth);

    // Update depth manager with new character position
    if (this.depthManager) {
      this.depthManager.updateSpritePosition(
        "character",
        result.characterPosition.y,
      );
      this.depthManager.forceSortSprites();
      console.log(
        `Updated character position in depth manager: Y=${result.characterPosition.y}`,
      );
    }

    // Update character controller with new stage's walkable area
    this.applyFloor(result.stage);
    this.characterController.setRoutes(result.stage.routes);

    // Update interaction points for the new stage
    if (result.stage.interactionPoints) {
      this.characterController.setInteractionPoints(
        result.stage.interactionPoints,
      );
    }

    // Update perspective scaling for the new stage
    this.perspectiveScaler.setPerspectiveConfig(result.stage.perspectiveScale);

    // Update Y-axis movement factor for the new stage
    this.characterController.setPerspective(result.stage.perspectiveScale);
    this.characterController.setMoveSpeed(
      result.stage.walkSpeed ?? PLAYER_WALK_SPEED,
    );
    this.npcManager.setWalkSettings(
      result.stage.perspectiveScale,
      result.stage.perspectiveMovement?.yMovementFactor ?? 1,
    );
    if (result.stage.perspectiveMovement) {
      this.characterController.setYMovementFactor(
        result.stage.perspectiveMovement.yMovementFactor,
      );
    }

    // Ensure NPC container is still properly attached and visible
    const npcContainer = this.npcManager.getContainer();
    if (!npcContainer.parent) {
      console.log("Re-adding orphaned NPC container to stage");
      this.app.stage.addChild(npcContainer);
    }

    // Force NPC container to render above background and objects after stage transition
    if (npcContainer.parent) {
      const parent = npcContainer.parent;
      const topIndex = parent.children.length - 1;
      parent.setChildIndex(npcContainer, topIndex);
      console.log(
        `Moved NPC container to top of render order (index ${topIndex})`,
      );
    }

    console.log(
      `After stage transition - NPC container: parent=${npcContainer.parent?.constructor.name}, children=${npcContainer.children.length}, visible=${npcContainer.visible}`,
    );

    // Debug stage hierarchy after transition
    console.log(
      `Stage children after transition: ${this.app.stage.children.length}`,
    );
    this.app.stage.children.forEach((child, index) => {
      console.log(
        `  ${index}: ${child.constructor.name} (visible: ${child.visible}, children: ${child.children?.length || 0})`,
      );
    });

    this.passersBy?.enterStage(result.stage.id, true);
    this.syncMapWalkers();
    this.cursorLabel?.hide();
    this.syncGnats();
    this.syncCourier();

    console.log(`Stage transition completed to: ${result.stage.name}`);
    console.log(
      `Character positioned at: (${result.characterPosition.x}, ${result.characterPosition.y})`,
    );
    console.log(
      `Character sprite visible: ${this.characterSprite.visible}, alpha: ${this.characterSprite.alpha}`,
    );

    // Revert to walk action after transition
    this.revertToWalkAction();
  }

  /** Is this screen position on the panel (verbs and inventory)? */
  private isOnPanel(position: Position): boolean {
    return position.x >= this.gameAreaWidth;
  }

  /** Game-area screen position to world position (the panel is left as is). */
  private toWorld(position: Position): Position {
    if (this.isOnPanel(position)) return position;
    return { x: this.camera.toWorld(position.x), y: position.y };
  }

  /** Entering a stage: put the view on the player straight away. */
  private resetCamera(stageWidth: number): void {
    this.camera.reset(
      stageWidth,
      this.characterSprite?.x ?? 0,
      this.stageManager.getCurrentStage()?.cameraPanAt,
    );
    this.lastCameraTime = performance.now();
    // Only wide stages need clipping (masks cost a little on phones). The
    // mask shape is only on the stage while it is in use: on its own it
    // would draw as a solid rectangle over the game.
    if (this.camera.scrolls()) {
      this.worldMask ??= new Graphics()
        .rect(0, 0, this.gameAreaWidth, this.config.gameHeight)
        .fill(0xffffff);
      this.app.stage.addChild(this.worldMask);
      if (this.gameWorldContainer)
        this.gameWorldContainer.mask = this.worldMask;
    } else {
      if (this.gameWorldContainer) this.gameWorldContainer.mask = null;
      this.worldMask?.removeFromParent();
    }
    this.applyCamera();
  }

  /** Glide the view after the player. */
  private followCamera(now: number): void {
    const dt = (now - this.lastCameraTime) / 1000;
    this.lastCameraTime = now;
    if (this.characterSprite) this.camera.follow(this.characterSprite.x, dt);
    this.applyCamera();
  }

  /** Shift everything drawn in world space by the camera's scroll. */
  private applyCamera(): void {
    const offset = this.camera.toScreen(0);
    if (this.gameWorldContainer) this.gameWorldContainer.x = offset;
    this.stageManager.setScroll(-offset);
    if (this.navDebug) this.navDebug.x = offset;
    if (this.lightDebug) this.lightDebug.x = offset;
    if (this.speechBubble) this.speechBubble.viewOffsetX = -offset;
  }

  /**
   * NPCs' ambient lines: said only when nothing else is being said, no
   * conversation is open and the scene is on screen.
   */
  private updateAmbientChatter(now: number): void {
    const canSpeak =
      !this.cutscene &&
      !this.saveMenu?.isOpen() &&
      !this.dialogueManager.isDialogueActive() &&
      !this.speechBubble?.isShowing() &&
      !this.sceneCover?.visible &&
      !this.jacking;
    const said = this.npcManager.nextAmbientLine(now, canSpeak);
    this.updateAmbientSounds(now, canSpeak && !said);
    if (!said || !this.speechBubble) return;

    const { npc, line } = said;
    const duration = this.calculateDialogueDisplayTime(line);
    const position = npc.getSpeechBubblePosition();
    this.speechBubble.showSpeech(line, duration, 0x00ff00); // NPC green
    this.speechBubble.positionAboveCharacter(
      position.x,
      position.y,
      this.config.gameHeight,
    );
    npc.startTalking();
    setTimeout(() => {
      // Leave the mouth alone if a conversation has started since.
      if (!this.dialogueManager.isDialogueActive()) npc.stopTalking();
    }, duration);
    console.log(`${npc.getName()} (ambient): "${line}"`);
  }

  /** The ambient sources on the current stage, created on first use. */
  private stageAmbientSources(): {
    source: AmbientSource;
    chatter: AmbientChatter;
  }[] {
    const stage = this.stageManager.getCurrentStage();
    if (!stage?.ambientSources) return [];
    return stage.ambientSources.map((source) => {
      const key = `${stage.id}:${source.id}`;
      let chatter = this.ambientChatters.get(key);
      if (!chatter) {
        chatter = new AmbientChatter(source.lines, seedFrom(key));
        this.ambientChatters.set(key, chatter);
      }
      return { source, chatter };
    });
  }

  /**
   * Sound captions from things in the scene (e.g. the bar's restroom):
   * only when nothing else is being said and the source is on screen.
   */
  private updateAmbientSounds(now: number, canSpeak: boolean): void {
    let said = false;
    for (const { source, chatter } of this.stageAmbientSources()) {
      const onScreen = this.camera.toScreen(source.position.x);
      const visible = onScreen > 40 && onScreen < this.gameAreaWidth - 40;
      const line = chatter.update(now, canSpeak && visible && !said);
      if (!line || !this.speechBubble) continue;
      said = true;
      this.speechBubble.showSpeech(
        line,
        this.calculateDialogueDisplayTime(line),
        source.color,
      );
      this.speechBubble.positionAboveCharacter(
        source.position.x,
        // positionAboveCharacter lifts text 100px above a character's
        // position; a source's position is where the caption itself goes.
        source.position.y + 100,
        this.config.gameHeight,
      );
      console.log(`Sound (${source.id}): ${line}`);
    }
  }

  /** Turn the verbs, inventory and action bar on or off (e.g. for cutscenes). */
  private setControlsEnabled(enabled: boolean): void {
    this.commandPanel?.setDisabled(!enabled);
    this.inventorySystem?.setDisabled(!enabled);
    this.actionBar?.setDisabled(!enabled);
  }

  /** Items that cutscenes and saved games can put in the inventory, by id. */
  private readonly itemMakers: Record<string, () => InventoryItem> = {
    [MEDS_ITEM_ID]: createMedsItem,
    [GOLDEN_KEY_ID]: createGoldenKeyItem,
    [VOUCHER_ITEM_ID]: () => createVoucherItem(this.voucherRedeemed()),
    [GNAT_ITEM_ID]: createGnatItem,
    [DRONE_ITEM_ID]: createDroneItem,
    [COUPLER_ITEM_ID]: createCouplerItem,
    [RESPIRATOR_ITEM_ID]: createRespiratorItem,
    ...Object.fromEntries(
      DESTINATIONS.map((to) => [parcelItemId(to), () => createParcelItem(to)]),
    ),
  };

  /** Scenes that conversations end with, by the id their response names. */
  private readonly dialogueScenes: Record<string, () => CutsceneScript> = {
    [JAKE_JOB_SCENE_ID]: () => JAKE_JOB_SCENE,
    [COURIER_ID_SCENE_ID]: () => COURIER_ID_SCENE,
    [JAKE_DELIVERIES_SCENE_ID]: () =>
      jakeDeliveriesScene(
        DESTINATIONS.filter(
          (to) => this.inventorySystem?.hasItem(parcelItemId(to)) ?? false,
        ),
      ),
  };

  /** The voucher perks redeemed so far (kept as dialogue flags). */
  private voucherRedeemed(): VoucherPerk[] {
    return VOUCHER_PERKS.map((p) => p.id).filter(
      (id) => this.dialogueManager.getFlag(voucherFlag(id)) === true,
    );
  }

  /** Redraw the voucher (if held) for the perks redeemed so far. */
  private refreshVoucher(): void {
    this.inventorySystem?.replaceItem(
      createVoucherItem(this.voucherRedeemed()),
    );
  }

  /** Turn the player (standing still) to face a screen direction. */
  private facePlayer(facing: Facing): void {
    const sprite = this.characterSprite;
    if (!sprite) return;
    const offset: Record<Facing, Position> = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      up: { x: 0, y: -100 },
      down: { x: 0, y: 100 },
    };
    this.characterController?.faceTowards({
      x: sprite.x + offset[facing].x,
      y: sprite.y + offset[facing].y,
    });
  }

  /** What cutscenes drive: the player, NPCs, speech, overlays, inventory. */
  private cutsceneHost(): CutsceneHost {
    const overlays = () => this.stageManager.getStageOverlayManager();
    return {
      setInputLocked: (locked) => this.setControlsEnabled(!locked),
      after: (ms, fn) => void setTimeout(fn, ms),
      readingTime: (line) => this.calculateDialogueDisplayTime(line),
      playerSay: (line, ms) => this.showPlayerSpeech(line, ms),
      npcSay: (npcId, line, ms) => {
        const npc = this.npcManager.getNPC(npcId);
        if (!npc || !this.speechBubble) return;
        const position = npc.getSpeechBubblePosition();
        this.speechBubble.showSpeech(line, ms, 0x00ff00); // NPC green
        this.speechBubble.positionAboveCharacter(
          position.x,
          position.y,
          this.config.gameHeight,
        );
        npc.startTalking();
        setTimeout(() => npc.stopTalking(), ms);
      },
      voiceSay: (line, ms, at, color) => {
        if (!this.speechBubble) return;
        this.speechBubble.showSpeech(line, ms, color);
        // positionAboveCharacter lifts text 100px above a character's
        // position; `at` is where the caption itself goes.
        this.speechBubble.positionAboveCharacter(
          at.x,
          at.y + 100,
          this.config.gameHeight,
        );
      },
      hideSpeech: () => this.speechBubble?.hideSpeech(),
      walkPlayer: (path) => this.characterController?.walkPath(path),
      isPlayerMoving: () => this.characterController?.isMoving() ?? false,
      stopPlayer: () => this.characterController?.stop(),
      placePlayer: (p) => {
        if (!this.characterSprite) return;
        this.characterSprite.x = p.x;
        this.characterSprite.y = p.y;
        this.depthManager?.updateSpritePosition("character", p.y);
      },
      facePlayer: (facing) => this.facePlayer(facing),
      walkNpc: (npcId, to) => void this.npcManager.moveNPCTo(npcId, to.x, to.y),
      isNpcMoving: (npcId) =>
        this.npcManager.getNPC(npcId)?.isMoving() ?? false,
      showOverlay: (id) => overlays().showOverlay(id),
      hideOverlay: (id) => overlays().hideOverlay(id),
      addItem: (itemId) => {
        const inventory = this.inventorySystem;
        const make = this.itemMakers[itemId];
        if (!inventory || !make) return;
        if (inventory.getAllItems().some((i) => i.id === itemId)) return;
        inventory.addItem(make());
      },
      removeItem: (itemId) => this.takeItem(itemId),
      effect: (id) => {
        const sprite = this.characterSprite;
        if (!sprite) return;
        if (id === JOLT_EFFECT) {
          this.joltPlayer();
          return;
        }
        if (id === LIGHTS_OUT_EFFECT) {
          this.lightsOut();
          return;
        }
        // The bites go for his neck; the drone comes out of his pocket.
        const high = id === DRONE_EFFECT ? 0.55 : 0.72;
        const at = { x: sprite.x, y: sprite.y - sprite.height * high };
        this.gnats?.play(id, at);
      },
      setFlag: (key, value) => {
        this.dialogueManager.setFlag(key, value);
        this.refreshVoucher(); // a voucher flag punches it
        this.syncGnats(); // a gnat flag lays one out cold
        this.syncCourier(); // a courier flag opens the crate
      },
    };
  }

  /**
   * Scenes for gives that do more than get a reaction, by
   * "npcId:itemId" (e.g. K-7 redeeming the voucher).
   */
  private readonly giveScenes: Record<string, () => CutsceneScript> = {
    [`${K7_ID}:${VOUCHER_ITEM_ID}`]: () => {
      const redeemed = this.voucherRedeemed();
      if (!redeemed.includes("chip")) return K7_VOUCHER_SCENE;
      // Carrying something to redeem: that's what the voucher is for.
      const has = (id: string) => this.inventorySystem?.hasItem(id) ?? false;
      if (has(DRONE_ITEM_ID) && !redeemed.includes("drone"))
        return k7DroneScene(redeemed);
      if (has(RESPIRATOR_ITEM_ID) && !redeemed.includes("respirator"))
        return k7RespiratorScene(redeemed);
      return k7Says(k7StatusLine(redeemed));
    },
    [`${K7_ID}:${DRONE_ITEM_ID}`]: () => k7DroneScene(this.voucherRedeemed()),
    [`${K7_ID}:${RESPIRATOR_ITEM_ID}`]: () =>
      k7RespiratorScene(this.voucherRedeemed()),
    [`${MAYA_ID}:${GNAT_ITEM_ID}`]: () => MAYA_DRONE_SCENE,
  };

  /**
   * Give an item to a person (Use item with them): hold it out, then their
   * reaction, or the scene that goes with it. Nothing changes hands unless
   * a scene says so.
   */
  private giveItem(npc: NPC, item: InventoryItem): void {
    console.log(`Giving ${item.name} to ${npc.getName()}`);
    this.characterController?.playReach("reach");
    const scene = this.giveScenes[`${npc.getId()}:${item.id}`];
    if (scene) {
      void this.playThenFit(scene());
      return;
    }
    const reaction = giveReaction(npc.getId(), this.npcName(npc), item.id);
    void this.playCutscene({
      name: `give ${item.id} to ${npc.getId()}`,
      async play(cut) {
        if (reaction.playerLine) await cut.say(reaction.playerLine);
        if (reaction.npcLine) await cut.npcSay(npc.getId(), reaction.npcLine);
      },
      end() {},
    });
  }

  /**
   * Play a cutscene: input is ignored while it runs (Esc skips it), and
   * the Walk verb is selected again once it is over.
   */
  private async playCutscene(script: CutsceneScript): Promise<void> {
    if (this.cutscene) return; // one at a time
    console.log(`Cutscene: ${script.name}`);
    // On touch screens, offer Skip once it's clearly more than a moment.
    const offerSkip = setTimeout(() => {
      if (this.cutscene && this.skipButton && isTouchUi())
        this.skipButton.hidden = false;
    }, SKIP_BUTTON_DELAY_MS);
    await runCutscene(
      this.cutsceneHost(),
      script,
      (cut) => (this.cutscene = cut),
      () => {
        clearTimeout(offerSkip);
        if (this.skipButton) this.skipButton.hidden = true;
        this.cutscene = null;
        this.revertToWalkAction();
        this.autosaveDue = true;
        console.log(`Cutscene over: ${script.name}`);
      },
    );
  }

  /** Tint the player and NPCs by the light where they stand. */
  private applyLighting(): void {
    const stage = this.stageManager.getCurrentStage();
    const lighting = stage ? lightingForStage(stage.id) : undefined;
    const sprites = this.npcManager.getAllNPCs().map((npc) => npc.getSprite());
    if (this.characterSprite) sprites.push(this.characterSprite);
    sprites.push(...(this.passersBy?.getSprites() ?? []));
    for (const sprite of sprites) {
      sprite.tint =
        lighting && stage
          ? lightForFeet(lighting, sprite.x, sprite.y, stage.backgroundHeight)
          : 0xffffff;
    }
  }

  /** Toggle the light zone debug drawing. */
  private toggleLightDebug(): void {
    if (!this.lightDebug) {
      this.lightDebug = new Graphics();
      const worldIndex = this.gameWorldContainer
        ? this.app.stage.getChildIndex(this.gameWorldContainer)
        : 0;
      this.app.stage.addChildAt(this.lightDebug, worldIndex + 1);
    } else {
      this.lightDebug.visible = !this.lightDebug.visible;
    }
    this.drawLightDebug();
    console.log(`Light debug ${this.lightDebug.visible ? "on" : "off"}`);
  }

  /** Draw each light zone as a tinted ellipse with its centre marked. */
  private drawLightDebug(): void {
    const g = this.lightDebug;
    if (!g) return;
    g.clear();
    const stage = this.stageManager.getCurrentStage();
    const lighting = stage ? lightingForStage(stage.id) : undefined;
    for (const zone of lighting?.zones ?? []) {
      g.ellipse(zone.x, zone.y, zone.rx, zone.ry)
        .fill({ color: zone.color, alpha: 0.12 + zone.strength * 0.15 })
        .stroke({ color: zone.color, width: 2 });
      g.circle(zone.x, zone.y, 4).fill(zone.color);
    }
  }

  /** Toggle the walkable area / obstacle / route debug drawing. */
  private toggleNavDebug(): void {
    if (!this.navDebug) {
      this.navDebug = new Graphics();
      const worldIndex = this.gameWorldContainer
        ? this.app.stage.getChildIndex(this.gameWorldContainer)
        : 0;
      this.app.stage.addChildAt(this.navDebug, worldIndex + 1);
      this.navDebug.visible = false;
    }
    this.navDebug.visible = !this.navDebug.visible;
    if (this.navDebug.visible) this.drawNavDebug();
    console.log(`Navigation debug ${this.navDebug.visible ? "on" : "off"}`);
  }

  private drawNavDebug(): void {
    const g = this.navDebug;
    const mesh = this.characterController?.getNavMesh();
    if (!g || !this.characterController) return;
    g.clear();
    const stage = this.stageManager.getCurrentStage();
    if (stage) {
      const floor = stageFloor(stage, this.hasFlag);
      g.poly(floor.walkableArea).stroke({ color: 0x00ff66, width: 2 });
      for (const obstacle of floor.obstacles) {
        g.poly(obstacle).fill({ color: 0xff3030, alpha: 0.35 });
      }
    }
    for (const blocker of mesh?.getBlockers() ?? []) {
      g.poly(blocker).stroke({ color: 0xff3030, width: 1 });
    }
    const routes = this.characterController.getRoutes();
    for (const [a, b] of routes?.getSegments() ?? []) {
      g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color: 0x40e0ff, width: 1 });
    }
    const route = this.characterController.getRoute();
    if (route.length && this.characterSprite) {
      g.moveTo(this.characterSprite.x, this.characterSprite.y);
      for (const p of route) g.lineTo(p.x, p.y);
      g.stroke({ color: 0xffe040, width: 2 });
      for (const p of route) g.circle(p.x, p.y, 3).fill(0xffe040);
    }
  }

  /** Show a line spoken by the player above their head (plays their talk animation). */
  private showPlayerSpeech(
    text: string,
    duration?: number,
    textColor?: number,
  ): void {
    if (!this.speechBubble || !this.characterSprite) return;
    this.speechBubble.showSpeech(text, duration, textColor, "player");
    this.speechBubble.positionAboveCharacter(
      this.characterSprite.x,
      speechAnchorY(this.characterSprite), // just above the head at any scale
      this.config.gameHeight,
    );
  }

  private revertToWalkAction(): void {
    // Revert to walk action after executing another action
    if (this.commandPanel) {
      this.commandPanel.setSelectedAction("walk");
    }

    this.handleActionChange("walk");
    console.log("Reverted to walk action");
  }

  private setPendingAction(
    action: ActionType,
    object: InteractiveObject,
  ): void {
    this.pendingAction = { action, object };
    console.log(`Set pending action: ${action} on ${object.name}`);
  }

  private setPendingItemObjectAction(
    item: InventoryItem,
    object: InteractiveObject,
  ): void {
    this.pendingItemObjectAction = { item, object };
    console.log(
      `Set pending item-object action: Use ${item.name} with ${object.name}`,
    );
  }

  private setPendingNPCAction(
    npc: NPC,
    action: ActionType,
    item?: InventoryItem,
  ): void {
    this.pendingNPCAction = { action, npc, item };
    console.log(`Set pending NPC action: ${action} on ${npc.getName()}`);
  }

  private async executePendingAction(): Promise<void> {
    if (!this.pendingAction) return;

    const { action, object } = this.pendingAction;
    console.log(`Executing pending action: ${action} on ${object.name}`);

    // Revert action bar color when we arrive at the object (before executing the action)
    if (this.actionBar) {
      this.actionBar.revertColor();
    }

    if (
      this.reachForGnats(action, object) ||
      this.useCourierThing(action, object) ||
      this.useLooverseThing(action, object)
    ) {
      this.pendingAction = undefined;
      this.actionBar?.unlockFromInteraction();
      this.revertToWalkAction();
      return;
    }

    // Check for stage transitions first (for walk actions only)
    const currentStage = this.stageManager.getCurrentStage();
    if (currentStage && action === "walk") {
      const transition = this.stageManager.findTransition(
        currentStage.id,
        object.id,
      );
      if (transition) {
        // Doors with an open/closed overlay only let you through when open
        {
          const overlayManager = this.stageManager.getStageOverlayManager();
          if (overlayManager.isObjectOpen(object.id) === false) {
            // Door is closed, show appropriate message
            if (this.speechBubble && this.characterSprite) {
              this.showPlayerSpeech(
                "The door is closed. I need to open it first.",
              );
            }
            this.pendingAction = undefined;
            // SCUMM behavior: unlock action bar when interaction completes
            if (this.actionBar) {
              this.actionBar.unlockFromInteraction();
            }
            this.revertToWalkAction();
            return;
          }
        }

        // The road out: only once the story gives him a reason to go
        if (
          transition.toStageId === OVERWORLD_STAGE_ID &&
          this.dialogueManager.getFlag(TRAVEL_FLAG) !== true
        ) {
          this.showPlayerSpeech(NOT_LEAVING_LINE);
          this.pendingAction = undefined;
          this.actionBar?.unlockFromInteraction();
          this.revertToWalkAction();
          return;
        }

        // The bouncer only lets chipped people into the bar
        if (object.id === "bar-door") {
          const outcome = barDoorOutcome(
            this.dialogueManager.getFlag(CHIP_FLAG) === true,
            this.dialogueManager.getFlag(BOUNCER_LET_IN_FLAG) === true,
          );
          if (outcome !== "enter") {
            this.pendingAction = undefined;
            this.actionBar?.unlockFromInteraction();
            await this.playCutscene(
              outcome === "refuse" ? BOUNCER_REFUSE_SCENE : BOUNCER_SCAN_SCENE,
            );
            if (outcome === "refuse") return;
          }
        }

        console.log(
          `Found stage transition from ${currentStage.id} to ${transition.toStageId}`,
        );
        await this.handleStageTransition(transition);
        // Clear the pending action and return - no need for other responses
        this.pendingAction = undefined;
        // SCUMM behavior: unlock action bar when interaction completes
        if (this.actionBar) {
          this.actionBar.unlockFromInteraction();
        }
        return;
      }
    }

    // Talking to an object with a dialogue tree (someone behind a door).
    if (action === "talk" && this.dialogueManager.hasTree(object.id)) {
      this.characterController?.faceTowards(object.getCenter());
      const bounds = object.getBounds();
      const node = this.dialogueManager.startDialogue(object.id, {
        x: bounds.x + bounds.width / 2,
        y: bounds.y - 6,
      });
      if (node) this.showDialogueNode(node);
      this.pendingAction = undefined;
      this.actionBar?.unlockFromInteraction();
      this.revertToWalkAction();
      return;
    }

    // Use / Get / Open: turn to the object and reach for it. The action's
    // effects (door opening, item picked up) run on the animation frame
    // where the hand is fully out.
    const reach = reachFor(action);
    const contactEffects: (() => void)[] = [];
    const atContact = (effect: () => void) => {
      if (reach && this.characterController) contactEffects.push(effect);
      else effect();
    };
    if (reach && this.characterController) {
      this.characterController.faceTowards(object.getCenter());
      this.characterController.playReach(reach, () =>
        contactEffects.forEach((effect) => effect()),
      );
    }

    // Get the appropriate response for this object-action combination
    const response = this.actionResponseSystem.getResponse(object.id, action);

    if (response) {
      // Show response text in speech bubble above character (only if text is not empty)
      if (this.speechBubble && this.characterSprite && response.text.trim()) {
        this.showPlayerSpeech(response.text);
      }

      // Handle special cases that need additional logic
      if (action === "get" && object.id === "golden-key") {
        // Special handling for pickupable items
        atContact(() => this.handleGetAction(object));
      }

      // Handle stage overlay triggers
      // Doors with an open/closed overlay toggle it when opened
      if (
        action === "open" &&
        this.stageManager.getStageOverlayManager().isObjectOpen(object.id) !==
          undefined
      ) {
        atContact(() => this.stageManager.triggerOverlay(object.id, action));
      }

      console.log(`${action.toUpperCase()}: ${response.text}`);
    } else {
      // Special case: walk actions with no response should do nothing
      if (action === "walk") {
        // Do nothing for walk actions without specific responses
        console.log(`Walk action on ${object.name} - no response needed`);
      } else {
        // Fallback for other unknown object-action combinations
        const fallbackText = `I can't ${action} the ${object.name}.`;
        if (this.speechBubble && this.characterSprite) {
          this.showPlayerSpeech(fallbackText);
        }
        console.log(`Unknown action: ${action} on ${object.name}`);
      }
    }

    // Clear the pending action
    this.pendingAction = undefined;

    // SCUMM behavior: unlock action bar when interaction completes
    if (this.actionBar) {
      this.actionBar.unlockFromInteraction();
    }

    // Revert to walk action after executing the action
    this.revertToWalkAction();
  }

  private executePendingItemObjectAction(): void {
    if (!this.pendingItemObjectAction) return;

    const { item, object } = this.pendingItemObjectAction;
    console.log(
      `Executing item-object action: Use ${item.name} with ${object.name}`,
    );

    // Revert action bar color when we arrive at the object
    if (this.actionBar) {
      this.actionBar.revertColor();
    }

    // Turn to the object and reach out with the item
    if (this.characterController) {
      this.characterController.faceTowards(object.getCenter());
      this.characterController.playReach("reach");
    }

    // Handle item-object combinations with speech responses
    this.handleItemObjectCombination(item, object);

    // Clear the pending action and selected item
    this.pendingItemObjectAction = undefined;
    this.selectedInventoryItem = undefined;

    // Revert to walk action after executing the action
    this.revertToWalkAction();
  }

  private handleItemObjectCombination(
    item: InventoryItem,
    object: InteractiveObject,
  ): void {
    // For now, provide generic responses for item-object combinations
    // In a full game, this would have specific logic for each combination

    let responseText;
    if (object.id === DRYER_SOCKET_ID) {
      if (item.id === COUPLER_ITEM_ID) {
        void this.logInAfter(PLUG_SCENE);
        return;
      }
      this.showPlayerSpeech(SOCKET_LINES.wrongItem);
      return;
    }

    const combinationKey = `${item.id}-${object.id}`;

    switch (combinationKey) {
      case `${MEDS_ITEM_ID}-${GNATS_ID}`:
        responseText = "They won't swallow pills. Only blood. Mine, usually.";
        break;
      default:
        responseText = `Using the ${item.name.toLowerCase()} with the ${object.name.toLowerCase()} doesn't seem to work.`;
    }

    // Show response in speech bubble
    if (this.speechBubble && this.characterSprite) {
      this.showPlayerSpeech(responseText);
    }

    console.log(`Item-Object combination: ${responseText}`);
  }

  private handleInventoryClick(slotIndex: number, item?: InventoryItem): void {
    if (item) {
      console.log(`Clicked inventory item: ${item.name} in slot ${slotIndex}`);

      // Use meds, then the meds again: take one
      if (this.selectedInventoryItem && item.id === MEDS_ITEM_ID) {
        if (this.selectedInventoryItem.id === MEDS_ITEM_ID) {
          this.takeMeds();
          return;
        }
      }

      // Check if we have a selected item for "use with" functionality
      if (
        this.selectedInventoryItem &&
        this.selectedInventoryItem.id !== item.id
      ) {
        console.log(
          `Using ${this.selectedInventoryItem.name} with ${item.name}`,
        );
        this.handleItemItemCombination(this.selectedInventoryItem, item);
        return;
      }

      // Default action for inventory items is "look" unless another action is selected
      const currentAction = this.gameState.currentAction;
      const actionToUse = currentAction === "walk" ? "look" : currentAction;

      // Handle "Use" action specially - select the item for "use with" functionality
      if (actionToUse === "use") {
        this.selectInventoryItemForUse(item);
      } else {
        this.handleInventoryItemAction(item, actionToUse);
      }
    } else {
      console.log(`Clicked empty inventory slot ${slotIndex}`);
    }
  }

  private handleItemItemCombination(
    item1: InventoryItem,
    item2: InventoryItem,
  ): void {
    // Handle item-to-item combinations
    let responseText;
    const combinationKey = `${item1.id}-${item2.id}`;

    switch (combinationKey) {
      default:
        responseText = `I can't use the ${item1.name.toLowerCase()} with the ${item2.name.toLowerCase()}.`;
    }

    // Show response in speech bubble
    if (this.speechBubble && this.characterSprite) {
      this.showPlayerSpeech(responseText);
    }

    // Clear selected item and revert action
    this.selectedInventoryItem = undefined;
    this.revertToWalkAction();

    console.log(`Item-Item combination: ${responseText}`);
  }

  private selectInventoryItemForUse(item: InventoryItem): void {
    this.selectedInventoryItem = item;

    // Update action bar to show "Use X with"
    if (this.actionBar) {
      this.actionBar.updateText(`Use ${item.name.toLowerCase()} with`);
    }

    console.log(`Selected ${item.name} for use - waiting for target`);
  }

  private handleInventoryItemAction(
    item: InventoryItem,
    action: ActionType,
  ): void {
    if (item.id === MEDS_ITEM_ID && action === "open") {
      this.takeMeds();
      return;
    }

    // Get the appropriate response for this inventory item-action combination
    const response = this.actionResponseSystem.getResponse(item.id, action);

    if (response) {
      // Show response text in speech bubble above character
      if (this.speechBubble && this.characterSprite) {
        this.showPlayerSpeech(response.text);
      }

      console.log(`${action.toUpperCase()} ${item.name}: ${response.text}`);
    } else if (action === "look") {
      this.showPlayerSpeech(item.description);
    } else {
      // Fallback for unknown item-action combinations
      const fallbackText = `I can't ${action} the ${item.name.toLowerCase()}.`;
      if (this.speechBubble && this.characterSprite) {
        this.showPlayerSpeech(fallbackText);
      }
      console.log(`Unknown action: ${action} on ${item.name}`);
    }
  }

  private handleInventoryHover(_slotIndex: number, item?: InventoryItem): void {
    if (item && this.actionBar && this.commandPanel) {
      // If we have a selected inventory item, don't show normal hover text or highlighting
      if (this.selectedInventoryItem) {
        return;
      }

      // Highlight the default action for this inventory item
      this.commandPanel.setDefaultActionHighlight(item.defaultAction);

      // Show the appropriate action with item name based on current action
      const currentAction = this.gameState.currentAction;
      const actionToUse = currentAction === "walk" ? "look" : currentAction;

      let actionText;
      switch (actionToUse.toLowerCase()) {
        case "look":
          actionText = `Look at ${item.name.toLowerCase()}`;
          break;
        case "use":
          actionText = `Use ${item.name.toLowerCase()}`;
          break;
        case "get":
          actionText = `Get ${item.name.toLowerCase()}`;
          break;
        case "talk":
          actionText = `Talk to ${item.name.toLowerCase()}`;
          break;
        case "open":
          actionText = `Open ${item.name.toLowerCase()}`;
          break;
        default:
          actionText = `${actionToUse} ${item.name.toLowerCase()}`;
      }

      this.actionBar.updateText(actionText);
    }
  }

  private handleInventoryHoverExit(): void {
    if (this.actionBar && this.commandPanel) {
      // Clear default action highlighting when leaving inventory
      if (!this.selectedInventoryItem) {
        this.commandPanel.clearDefaultActionHighlight();
      }

      // Only revert to default text if we don't have a selected inventory item
      if (this.selectedInventoryItem) {
        // Keep showing "Use X with" text when leaving inventory area
        this.actionBar.updateText(
          `Use ${this.selectedInventoryItem.name.toLowerCase()} with`,
        );
      } else {
        // Return action bar to showing current action (not default text which shows object names)
        this.actionBar.setAction(this.gameState.currentAction);
      }
    }
  }

  private startGameLoop(): void {
    this.gameState.isRunning = true;
    this.gameState.lastUpdateTime = performance.now();

    const gameLoop = (currentTime: number) => {
      if (!this.gameState.isRunning) return;

      // const deltaTime = (currentTime - this.gameState.lastUpdateTime) / 1000;
      this.gameState.lastUpdateTime = currentTime;

      this.update();
      this.render();

      requestAnimationFrame(gameLoop);
    };

    requestAnimationFrame(gameLoop);
  }

  private update(): void {
    const currentTime = performance.now();

    // Check current movement state
    const isCurrentlyMoving = this.characterController?.isMoving() || false;

    // Update character movement and animation
    if (this.characterController) {
      this.characterController.update(currentTime);
    }

    // Update NPCs. Those on rounds stay put while the player deals with
    // anyone, or a cutscene plays.
    if (
      this.dialogueManager.isDialogueActive() ||
      this.pendingNPCAction ||
      this.cutscene
    ) {
      this.npcManager.holdRounds(currentTime + 1500);
    }
    this.npcManager.update(currentTime);
    this.updatePassersBy(currentTime);
    this.mapWalkers?.update(currentTime);
    this.gnats?.update(currentTime);

    // Animate background effects (neon signs)
    this.stageManager.updateEffects(currentTime);

    // SCUMM-style depth sorting: only when needed, not every frame
    if (this.depthManager) {
      this.depthManager.sortSpritesIfNeeded();
    }

    if (this.navDebug?.visible) this.drawNavDebug();
    if (this.lightDebug?.visible) this.drawLightDebug();

    // Update character perspective scaling based on Y position
    if (this.characterSprite) {
      this.perspectiveScaler.updateSpriteScale(this.characterSprite);
    }

    this.applyLighting();
    this.updateMeds(currentTime);
    this.updatePlayerGear();
    this.updateFilthSteps();

    // Update depth sorting if needed
    if (this.depthManager) {
      this.depthManager.sortSprites();
    }

    this.followCamera(currentTime);
    this.updateAmbientChatter(currentTime);

    // A finished stage change: everything above has now been placed,
    // scaled and lit for the new scene, so show it.
    if (this.revealPending && this.sceneCover) {
      this.sceneCover.visible = false;
      this.revealPending = false;
      this.autosaveDue = true;
    }

    // Check if movement just completed and we have a pending action
    if (this.wasCharacterMoving && !isCurrentlyMoving && this.pendingAction) {
      // Execute pending action asynchronously but don't await to avoid blocking game loop
      this.executePendingAction().catch(console.error);
    }

    // Check if movement just completed and we have a pending item-object action
    if (
      this.wasCharacterMoving &&
      !isCurrentlyMoving &&
      this.pendingItemObjectAction
    ) {
      this.executePendingItemObjectAction();
    }

    // Check if movement just completed and we have a pending NPC action
    if (
      this.wasCharacterMoving &&
      !isCurrentlyMoving &&
      this.pendingNPCAction
    ) {
      this.executePendingNPCAction().catch(console.error);
    }

    // Check if walk action just completed and we need to revert action bar color
    if (
      this.wasCharacterMoving &&
      !isCurrentlyMoving &&
      this.isPendingWalkActionColor
    ) {
      if (this.actionBar) {
        this.actionBar.revertColor();
      }
      this.isPendingWalkActionColor = false;
    }

    // Update movement tracking for next frame
    this.wasCharacterMoving = isCurrentlyMoving;

    this.updateSaving();
  }

  private render(): void {
    // Additional rendering logic will be added in future tasks
    // PixiJS handles the main rendering automatically
  }

  private executeDefaultAction(
    action: ActionType,
    object: InteractiveObject,
  ): void {
    // Temporarily set the game state to the default action
    const previousAction = this.gameState.currentAction;
    this.gameState.currentAction = action;

    // SCUMM behavior: right-click interruption cancels pending action
    if (this.pendingAction) {
      console.log("Right-click interruption: cancelling pending action");
      this.pendingAction = undefined;
    }

    // Update action bar to show the default action with object name
    // Force update even if locked (right-click interruption)
    if (this.actionBar) {
      this.actionBar.unlockFromInteraction(); // Temporarily unlock
      this.actionBar.showObjectHoverWithAction(object.name, action);
    }

    // Move character to object and execute the default action
    const success = this.characterController?.moveToObject(object);

    if (success) {
      console.log(
        `Moving to execute default action: ${action} on ${object.name}`,
      );

      // Flash action bar pink when object is clicked
      if (this.actionBar) {
        // SCUMM behavior: unlock any previous interaction before starting new one
        this.actionBar.unlockFromInteraction();
        this.actionBar.flashPink();
        // SCUMM behavior: lock action bar during interaction (no hover updates)
        this.actionBar.lockForInteraction();
      }

      // Store the pending action to execute when movement completes
      this.setPendingAction(action, object);
    } else {
      console.log(`Cannot reach object: ${object.name}`);
      // Restore previous action if movement failed
      this.gameState.currentAction = previousAction;

      // Restore previous action bar state if movement failed
      if (this.actionBar) {
        this.actionBar.setAction(previousAction);
      }
    }
  }

  private executeDefaultNPCAction(action: ActionType, npc: NPC): void {
    // Temporarily set the game state to the default action
    const previousAction = this.gameState.currentAction;
    this.gameState.currentAction = action;

    // SCUMM behavior: right-click interruption cancels pending action
    if (this.pendingAction) {
      console.log("Right-click NPC interruption: cancelling pending action");
      this.pendingAction = undefined;
    }

    // Update action bar to show the default action with NPC name
    // Force update even if locked (right-click interruption)
    if (this.actionBar) {
      this.actionBar.unlockFromInteraction(); // Temporarily unlock
      this.actionBar.showObjectHoverWithAction(this.npcName(npc), action);
    }

    // Move character to NPC interaction point and execute the default action
    npc.attend(performance.now()); // someone at work stops and turns round
    const interactionPoint = npc.getInteractionPoint();
    const success = this.characterController?.moveTo(
      interactionPoint.x,
      interactionPoint.y,
    );

    if (success) {
      console.log(
        `Moving to execute default action: ${action} on ${npc.getName()}`,
      );

      // Flash action bar pink when NPC is clicked
      if (this.actionBar) {
        this.actionBar.flashPink();
      }

      // Store the pending action to execute when movement completes
      this.setPendingNPCAction(npc, action);
    } else {
      console.log(`Cannot reach NPC: ${npc.getName()}`);
      // Restore previous action if movement failed
      this.gameState.currentAction = previousAction;

      // Restore previous action bar state if movement failed
      if (this.actionBar) {
        this.actionBar.setAction(previousAction);
      }
    }
  }

  private executeDefaultInventoryAction(
    action: ActionType,
    item: InventoryItem,
  ): void {
    // For inventory items, execute the action immediately (no movement required)
    console.log(`Executing default action: ${action} on ${item.name}`);
    this.handleInventoryItemAction(item, action);
  }

  private getInventorySlotAtPosition(): number | undefined {
    // This is a simplified calculation - in reality you'd need to account for
    // inventory positioning, slot size, spacing, etc.
    // For now, returning undefined to disable right-click on inventory
    // This can be implemented properly later if needed
    return undefined;
  }

  getScale(): number {
    return this.scale;
  }

  getConfig(): GameConfig {
    return { ...this.config };
  }

  getGameState(): GameState {
    return { ...this.gameState };
  }

  getAssetManager(): AssetManager {
    return this.assetManager;
  }

  getSpriteGenerator(): SpriteGenerator {
    return this.spriteGenerator;
  }

  getCharacterSprites(): CharacterSprites | undefined {
    return this.characterSprites;
  }

  getCharacterSprite(): Sprite | undefined {
    return this.characterSprite;
  }

  getInputManager(): InputManager | undefined {
    return this.inputManager;
  }

  getObjectManager(): ObjectManager {
    return this.objectManager;
  }

  getCharacterController(): CharacterController | undefined {
    return this.characterController;
  }

  getActionBar(): ActionBar | undefined {
    return this.actionBar;
  }

  getCommandPanel(): CommandPanel | undefined {
    return this.commandPanel;
  }

  getInventorySystem(): InventorySystem | undefined {
    return this.inventorySystem;
  }

  getStageManager(): StageManager {
    return this.stageManager;
  }

  getPerspectiveScaler(): PerspectiveScaler {
    return this.perspectiveScaler;
  }

  getNPCManager(): NPCManager {
    return this.npcManager;
  }

  /** What the player owns at the start: just the anti-rejection meds. */
  private giveStartingInventory(): void {
    this.inventorySystem?.addItem(createMedsItem());
  }

  // People walking the map (see navigation/mapWalkers.ts)

  /** On a map with walkers, put people on its routes; elsewhere, none. */
  private syncMapWalkers(): void {
    const stage = this.stageManager.getCurrentStage();
    const wanted = stage?.mapWalkers && stage.routes ? stage : undefined;
    const doors = wanted?.mapWalkers?.doors ?? [];
    if (this.mapWalkers) {
      this.mapWalkers.destroy();
      this.mapWalkers = undefined;
    }
    if (!wanted?.routes || !this.depthManager) return;
    this.mapWalkerLooks ??= MapWalkersLayer.makeLooks(
      this.spriteGenerator,
      this.app.renderer,
    );
    this.mapWalkers = new MapWalkersLayer(
      wanted.routes,
      doors,
      wanted.perspectiveScale?.minScale ?? 1,
      this.depthManager,
      this.mapWalkerLooks,
    );
  }

  // Gnats (see scenes/gnats.ts)

  private setupGnats(): void {
    const stage = this.stageManager.getCurrentStage();
    if (!stage || !this.depthManager) return;
    this.gnats = new GnatLayer(stage.id, this.depthManager);
    this.syncGnats();
  }

  /** Show the gnats, and the one asleep on the ground, where they belong. */
  private syncGnats(): void {
    const stage = this.stageManager.getCurrentStage();
    const down = this.dialogueManager.getFlag(GNAT_FLAGS.down) === true;
    const drone = this.dialogueManager.getFlag(GNAT_FLAGS.drone) === true;
    this.gnats?.sync(stage?.id, down, drone);

    const there = this.objectManager.getObject(FALLEN_GNAT_ID) !== undefined;
    const wanted = down && this.objectManager.getObject(GNATS_ID) !== undefined;
    if (there && !wanted) {
      this.objectManager.clearHover();
      this.objectManager.removeObject(FALLEN_GNAT_ID);
    } else if (!there && wanted) {
      this.objectManager.addObject({
        id: FALLEN_GNAT_ID,
        name: "sleeping gnat",
        position: { x: LANDING.x - 26, y: LANDING.y - 38 },
        width: 52,
        height: 42,
        description: "A gnat, asleep",
        defaultAction: "get",
      });
    }
  }

  /** Reaching for the gnats, or the fallen one; false if it's neither. */
  private reachForGnats(
    action: ActionType,
    object: InteractiveObject,
  ): boolean {
    if (action === "look" || action === "talk") return false;
    if (object.id === GNATS_ID) {
      this.facePlayer("left"); // he stands to the right of them
      if (this.dialogueManager.getFlag(GNAT_FLAGS.caught) === true) {
        this.showPlayerSpeech(GNAT_LINES.wary);
        return true;
      }
      const drowsy = this.dialogueManager.getFlag(GNAT_FLAGS.drowsy) === true;
      void this.playCutscene(biteScene(drowsy));
      return true;
    }
    if (object.id === FALLEN_GNAT_ID && action === "get") {
      this.characterController?.faceTowards(object.getCenter());
      const pickUp = () => {
        if (!this.inventorySystem?.addItem(createGnatItem())) return;
        this.dialogueManager.setFlag(GNAT_FLAGS.down, false);
        this.syncGnats();
        this.showPlayerSpeech(GNAT_LINES.pickUp);
        this.autosaveDue = true;
      };
      this.characterController?.playReach("reachLow", pickUp);
      return true;
    }
    return false;
  }

  /** In the LooV, stepping on one of the smiley shapes makes him say so. */
  private updateFilthSteps(): void {
    const sprite = this.characterSprite;
    const inLooV =
      this.stageManager.getCurrentStage()?.id === VR_RESTROOM_STAGE_ID;
    if (!sprite || !inLooV) {
      this.filthSteps.reset();
      return;
    }
    const line = this.filthSteps.step(sprite.x, sprite.y);
    if (line && !this.cutscene) this.showPlayerSpeech(line);
  }

  /** Dress the player: his fitted cybernetics, or the LooV's free skin. */
  private updatePlayerGear(): void {
    const controller = this.characterController;
    if (!controller) return;
    // He wears them once K-7 has fitted them (the voucher complete); in
    // the LooV his avatar wears the free default skin instead.
    const fitted = this.dialogueManager.getFlag(GEAR_FITTED_FLAG) === true;
    const avatar = this.stageManager.getCurrentStage()?.avatarSkin === true;
    const gear = { respirator: fitted, drone: fitted, avatar };
    const key = gearKey(gear);
    if (key === this.playerGearKey) return;
    this.playerGearKey = key;
    this.characterSprites =
      this.spriteGenerator.generatePlayerSpritesWithRenderer(
        this.app.renderer,
        gear,
      );
    controller.setSprites(this.characterSprites);
  }

  /** He takes a pill. (The bottle never runs out.) */
  private takeMeds(): void {
    this.cancelPlayerActions();
    const { line, drowsy } = takePill((key) =>
      this.dialogueManager.getFlag(key),
    );
    this.dialogueManager.setFlag(GNAT_FLAGS.drowsy, drowsy);
    if (line === GNAT_LINES.pill) this.medsClock.start(); // a fresh dose
    this.showPlayerSpeech(line);
    this.autosaveDue = true;
  }

  /**
   * Run the meds' clock (only in free play), end it if a gnat drank the
   * dose, wear off with a line, and show how drugged he is.
   */
  private updateMeds(now: number): void {
    // Real time, even at a low frame rate; only a long stall is skipped.
    const dt = Math.min(1000, Math.max(0, now - this.lastMedsTime));
    this.lastMedsTime = now;
    const drowsy = this.dialogueManager.getFlag(GNAT_FLAGS.drowsy) === true;
    if (this.medsClock.active && !drowsy) this.medsClock.stop();
    const freePlay =
      this.playing &&
      !this.cutscene &&
      !this.dialogueManager.isDialogueActive() &&
      !this.saveMenu?.isOpen();
    if (freePlay && this.medsClock.tick(dt)) {
      this.dialogueManager.setFlag(GNAT_FLAGS.drowsy, false);
      this.showPlayerSpeech(MEDS_WORN_OFF_LINE);
      this.autosaveDue = true;
    }
    this.showDrugged(now);
  }

  /**
   * Sway and nod by shifting where he is drawn (his real position stays
   * put), tint him, and draw his double-vision ghost beside him.
   */
  private showDrugged(now: number): void {
    const sprite = this.characterSprite;
    if (!sprite) return;
    const look = druggedLook(now, this.medsClock.strength());
    sprite.pivot.set(-Math.round(look.swayX), -Math.round(look.nodY));
    sprite.tint = multiply(sprite.tint as number, look.tint);

    if (look.echoAlpha <= 0) {
      if (this.medsEcho) this.medsEcho.visible = false;
      return;
    }
    if (!this.medsEcho) {
      this.medsEcho = new Sprite(sprite.texture);
      this.medsEcho.eventMode = "none";
      this.depthManager?.registerSprite(
        "character-echo",
        this.medsEcho,
        sprite.y + 0.5,
        "character",
      );
    }
    const echo = this.medsEcho;
    echo.visible = sprite.visible;
    echo.texture = sprite.texture;
    echo.anchor.copyFrom(sprite.anchor);
    echo.scale.copyFrom(sprite.scale);
    echo.pivot.copyFrom(sprite.pivot);
    echo.x = sprite.x + Math.round(look.echoX * sprite.scale.x);
    echo.y = sprite.y;
    echo.alpha = look.echoAlpha * sprite.alpha;
    echo.tint = sprite.tint;
    // Just in front of him: a see-through double.
    this.depthManager?.updateSpritePosition("character-echo", sprite.y + 0.5);
  }

  /** The flags, with how long the meds have left if they're working. */
  private flagsToSave(): SavedGame["flags"] {
    const flags = { ...this.dialogueManager.getAllFlags() };
    delete flags[MEDS_LEFT_FLAG];
    if (this.medsClock.active) {
      flags[MEDS_LEFT_FLAG] = Math.round(this.medsClock.remainingMs);
    }
    return flags;
  }

  private isOnPlayer({ x, y }: Position): boolean {
    const sprite = this.characterSprite;
    if (!sprite) return false;
    return (
      Math.abs(x - sprite.x) < sprite.width * 0.25 &&
      y < sprite.y &&
      y > sprite.y - sprite.height * 0.95
    );
  }

  private takeItem(itemId: string): void {
    const inventory = this.inventorySystem;
    if (!inventory) return;
    const left = inventory.getAllItems().filter((i) => i.id !== itemId);
    if (inventory.hasItem(itemId)) inventory.setItems(left);
  }

  // The courier puzzle (see scenes/courier.ts)

  /** Show the crate, shut or open, and the coupler in its socket. */
  private syncCourier(): void {
    const overlays = this.stageManager.getStageOverlayManager();
    const flag = (key: string) => this.dialogueManager.getFlag(key);
    for (const { id, visible } of courierOverlays(flag)) {
      if (visible) overlays.showOverlay(id);
      else overlays.hideOverlay(id);
    }
  }

  /** The sample bowl, the dryer socket and the crate; false if not those. */
  private useCourierThing(
    action: ActionType,
    object: InteractiveObject,
  ): boolean {
    const flag = (key: string) => this.dialogueManager.getFlag(key);
    const reachThen = (scene: CutsceneScript) => {
      const controller = this.characterController;
      if (!controller) return void this.playCutscene(scene);
      controller.faceTowards(object.getCenter());
      controller.playReach("reach", () => void this.playCutscene(scene));
    };
    const doing = action === "use" || action === "get" || action === "open";

    if (
      object.id === SAMPLE_BOWL_ID &&
      (action === "get" || action === "use")
    ) {
      const chipped = flag(CHIP_FLAG) === true;
      reachThen(sampleScene(chipped, flag(COURIER_FLAGS.sample) === true));
      return true;
    }
    if (object.id === DRYER_SOCKET_ID) {
      const outcome = socketOutcome(flag);
      if (action === "look" && outcome !== "empty") {
        this.showPlayerSpeech(COURIER_LATER_LOOKS.plugged);
        return true;
      }
      if (action !== "use" && action !== "get") return false;
      this.characterController?.faceTowards(object.getCenter());
      if (outcome === "enter") void this.logInAfter(PORT_AGAIN_SCENE);
      else this.showPlayerSpeech(SOCKET_LINES[outcome]);
      return true;
    }
    if (object.id === CRATE_ID) {
      const open = flag(COURIER_FLAGS.crate) === true;
      if (action === "look" && open) {
        this.showPlayerSpeech(COURIER_LATER_LOOKS.crateOpen);
        return true;
      }
      if (!doing || action === "get") return false;
      reachThen(crateScene(flag));
      return true;
    }
    return false;
  }

  /** The LooV's fittings and its NUKE console; false if not those. */
  private useLooverseThing(
    action: ActionType,
    object: InteractiveObject,
  ): boolean {
    const scene = looverseScene(object.id, action, (key) =>
      this.dialogueManager.getFlag(key),
    );
    if (!scene) return false;
    this.characterController?.faceTowards(object.getCenter());
    void this.playCutscene(scene);
    return true;
  }

  /** The virtual restroom's lights go out for a moment. */
  private lightsOut(): void {
    const dark = new Graphics()
      .rect(0, 0, this.gameAreaWidth, this.config.gameHeight)
      .fill({ color: 0x000000, alpha: 0.8 });
    dark.eventMode = "none";
    // Just over the room, under speech and the panel.
    const world = this.gameWorldContainer;
    const at = world ? this.app.stage.getChildIndex(world) + 1 : 0;
    this.app.stage.addChildAt(dark, at);
    setTimeout(() => dark.destroy(), LIGHTS_OUT_MS);
  }

  /** Play a scene at the restroom's port, then log into the virtual restroom. */
  private async logInAfter(scene: CutsceneScript): Promise<void> {
    await this.playCutscene(scene);
    await this.handleStageTransition(LOG_IN);
  }

  /** The dryer's roar shakes him about. */
  private joltPlayer(): void {
    const sprite = this.characterSprite;
    if (!sprite) return;
    const home = sprite.x;
    const start = performance.now();
    const shake = () => {
      if (performance.now() - start >= JOLT_MS) {
        sprite.x = home;
        return;
      }
      sprite.x = home + (Math.random() < 0.5 ? -3 : 3);
      setTimeout(shake, 40);
    };
    shake();
  }

  // Passers-by (see navigation/passersby.ts)

  private setupPassersBy(): void {
    const stage = this.stageManager.getCurrentStage();
    if (!stage?.passersBy || !this.depthManager) return;
    this.passersBy = new PassersByLayer(
      stage.id,
      stage.passersBy,
      this.depthManager,
      this.spriteGenerator,
      this.app.renderer,
    );
    // Nobody about at first: the opening has the street to itself.
    this.passersBy.enterStage(stage.id, false);
  }

  private updatePassersBy(now: number): void {
    const canSpawn = this.playing && !this.cutscene && !this.saveMenu?.isOpen();
    const player = this.characterController?.getCurrentPosition();
    this.passersBy?.update(now, canSpawn, player);
    this.followPasserBySpeech();

    // Someone walked away from under a still pointer: look again.
    if (!this.overPasserBy || !this.lastHoverPosition) return;
    const { x, y } = this.toWorld(this.lastHoverPosition);
    const walking = this.gameState.currentAction === "walk";
    if (walking || !this.passersBy?.at(x, y))
      this.handleCanvasHover(this.lastHoverPosition);
  }

  /** Talk, look and so on at someone who isn't going to stop. */
  private botherPasserBy(person: PasserBy, action: ActionType): void {
    const hadItem = this.selectedInventoryItem !== undefined;
    this.cancelPlayerActions();
    const sprite = this.passersBy?.spriteOf(person.id);
    if (!sprite) return;
    this.characterController?.faceTowards({
      x: sprite.x,
      y: sprite.y,
    });
    if (action === "look" && !hadItem) {
      this.showPlayerSpeech(PASSERS_BY[person.type].description);
      return;
    }
    const line = this.passersBy!.brushOff(person.type);
    const duration = this.calculateDialogueDisplayTime(line);
    this.speechBubble?.showSpeech(line, duration, 0x00ff00); // NPC green
    this.passerBySpeaking = { id: person.id, line };
    this.followPasserBySpeech();
    console.log(`${PASSERS_BY[person.type].name} (walking by): "${line}"`);
  }

  /** Keep a passer-by's line above their head while they walk. */
  private followPasserBySpeech(): void {
    const speaking = this.passerBySpeaking;
    if (!speaking || !this.speechBubble) return;
    const sprite = this.passersBy?.spriteOf(speaking.id);
    if (!sprite || !this.speechBubble.isShowingLine(speaking.line)) {
      this.passerBySpeaking = undefined;
      return;
    }
    this.speechBubble.positionAboveCharacter(
      sprite.x,
      speechAnchorY(sprite),
      this.config.gameHeight,
    );
  }

  // Saving and loading (see backlog/docs/saving.md)

  private setupSaving(): void {
    this.saveMenu = new SaveMenu(
      document.getElementById("app")!,
      this.saveStore,
      {
        capture: () => this.captureSave(),
        restore: (save) => this.restoreSave(save),
        newGame: () => this.startNewGame(),
        autosaveFailed: () => this.autosaveFailed,
        onClose: () => this.app.canvas.focus(),
      },
    );
    this.menuButton = document.createElement("button");
    this.menuButton.type = "button";
    this.menuButton.className = "menu-button";
    this.menuButton.textContent = "Menu";
    this.menuButton.disabled = true;
    this.menuButton.addEventListener("click", () => this.openMenu());
    this.gameContainer.appendChild(this.menuButton);

    // No Esc key on a phone: a Skip button during cutscenes instead.
    this.skipButton = document.createElement("button");
    this.skipButton.type = "button";
    this.skipButton.className = "skip-button";
    this.skipButton.textContent = "Skip";
    this.skipButton.hidden = true;
    this.skipButton.addEventListener("click", () => this.cutscene?.skip());
    this.gameContainer.appendChild(this.skipButton);

    // Leaving the page: keep where the player has got to.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") this.autosave();
    });
    window.addEventListener("pagehide", () => this.autosave());
  }

  private startNewGame(): void {
    this.playing = true;
    this.giveStartingInventory();
    void this.playCutscene(OPENING_SCENE);
  }

  /** Between scenes, conversations, room changes and reaches. */
  private canSave(): boolean {
    return (
      this.playing &&
      !this.cutscene &&
      !this.dialogueManager.isDialogueActive() &&
      !this.sceneCover?.visible &&
      !this.jacking &&
      !this.characterController?.isReaching()
    );
  }

  private openMenu(): void {
    if (!this.canSave() || this.saveMenu?.isOpen()) return;
    this.cancelPlayerActions();
    this.saveMenu?.open("menu");
  }

  /** Stop walking and forget anything the player was about to do. */
  private cancelPlayerActions(): void {
    this.pendingAction = undefined;
    this.pendingItemObjectAction = undefined;
    this.pendingNPCAction = undefined;
    this.selectedInventoryItem = undefined;
    this.isPendingWalkActionColor = false;
    if (this.characterController?.isMoving()) this.characterController.stop();
    this.actionBar?.unlockFromInteraction();
    this.actionBar?.revertColor();
    this.revertToWalkAction();
  }

  /** Each frame: the Menu button, and any autosave that is due. */
  private updateSaving(): void {
    const canSave = this.canSave();
    if (this.menuButton && this.menuButton.disabled === canSave)
      this.menuButton.disabled = !canSave;
    if (this.autosaveDue) this.autosave();
  }

  private autosave(): void {
    if (!this.canSave()) return; // if due, tried again next frame
    this.autosaveDue = false;
    this.autosaveFailed = !this.saveStore.write("auto", this.captureSave());
    console.log(this.autosaveFailed ? "Autosave failed" : "Autosaved");
  }

  private captureSave(): SavedGame {
    const stage = this.stageManager.getCurrentStage()!;
    const controller = this.characterController!;
    return {
      game: SAVE_GAME_ID,
      version: SAVE_VERSION,
      savedAt: Date.now(),
      stageId: stage.id,
      place: stage.name,
      position: controller.getCurrentPosition(),
      facing: controller.getDirection(),
      flags: this.flagsToSave(),
      items: this.inventorySystem!.getAllItems().map((item) => item.id),
      removedObjects: this.stageManager.getAllRemovedObjects(),
      overlays: this.stageManager.getStageOverlayManager().getVisibility(),
    };
  }

  /** Replace the game in progress (if any) with a saved one. */
  private async restoreSave(save: SavedGame): Promise<void> {
    const stage = this.stageManager.getStage(save.stageId);
    if (!stage) {
      throw new SaveError("That save is in a place this game doesn't have.");
    }
    this.cancelPlayerActions();
    this.speechBubble?.hideSpeech();
    this.dialogueManager.replaceFlags(save.flags);
    this.medsClock.resume(
      medsLeftOnLoad(
        save.flags[GNAT_FLAGS.drowsy] === true,
        save.flags[MEDS_LEFT_FLAG],
      ),
    );
    this.stageManager.replaceRemovedObjects(save.removedObjects);
    this.inventorySystem!.setItems(
      save.items
        .filter((id) => Object.keys(this.itemMakers).includes(id))
        .map((id) => this.itemMakers[id]()),
    );
    const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
    await this.handleStageTransition({
      fromStageId: save.stageId,
      toStageId: save.stageId,
      triggerObjectId: "",
      targetPosition: {
        x: clamp(save.position.x, stage.backgroundWidth),
        y: clamp(save.position.y, this.config.gameHeight),
      },
      targetFacing: save.facing,
    });
    this.stageManager.getStageOverlayManager().setVisibility(save.overlays);
    this.syncCourier(); // the flags have the last word
    this.playing = true;
  }
}
