import { AmbientChatter } from "./AmbientChatter";
import { Sprite } from "pixi.js";
import { Position } from "./types";
import { CharacterSprites, Direction, pixelRowsFor } from "./SpriteGenerator";
import { spriteHit } from "./sprites/hitTest";
import { talkFrameAt } from "./TalkAnimation";
import { speechAnchorY } from "./SpeechBubble";
import {
  IdleAnimator,
  NPC_IDLE,
  seedFrom,
  seededRandom,
} from "./IdleAnimation";
import { Rounds, type Stop } from "./navigation/rounds";
import {
  facingFor,
  legSeconds,
  speedFactorAt,
  type WalkSettings,
} from "./navigation/walking";

export interface NPCData {
  id: string;
  name: string;
  position: Position;
  description: string;
  dialogues?: string[]; // Lines for Talk when the NPC has no dialogue tree
  /** Lines the NPC says on their own every so often, without being talked to. */
  ambientLines?: string[];
  defaultAction?: string; // Default action when right-clicking (usually "talk")
  spriteType?: string; // Type of sprite to use (basic, bartender, customer, mechanic, android)
  interactionPoint?: Position; // Where the character should stand to interact with this NPC
  facingDirection?: Direction; // Which direction the NPC should face (default: down)
  seated?: boolean; // Sitting down: never walks anywhere
  /** What the player calls them until they've talked (see npcPresence). */
  unknownName?: string;
  /** Only in the room once this story flag is set. */
  requiresFlag?: string;
  /** Gone from the room once this story flag is set. */
  goneWithFlag?: string;
  /**
   * Spots they work between when left alone (see navigation/rounds), even
   * off the floor (behind a counter). Their position should be one of them.
   */
  rounds?: Stop[];
}

/** After being clicked, how long they stay put for the player, ms. */
const ATTEND_MS = 6000;

interface NPCMovementState {
  isMoving: boolean;
  startPosition: Position;
  targetPosition: Position;
  /** When progress was last advanced. */
  lastTime: number;
  /** How far along the walk (0..1). */
  progress: number;
  /** Seconds the walk takes at full speed. */
  seconds: number;
}

interface NPCAnimationState {
  currentFrame: "idle" | "walk1" | "walk2" | "walk3" | "walk4" | "talk";
  frameStartTime: number;
  frameDuration: number; // 300ms as per spec
  isWalking: boolean;
}

export class NPC {
  private sprite: Sprite;
  private data: NPCData;
  private sprites: CharacterSprites;
  private currentFrame: "idle" | "talk" = "idle";
  /** When the current talk started (set on the first update after startTalking). */
  private talkStartTime: number | null = null;
  /** Blinks and random fidgets while standing still. */
  private idle: IdleAnimator;
  private idleActive = false;
  private movementState: NPCMovementState;
  private animationState: NPCAnimationState;
  private moveSpeed: number = 120; // Slightly slower than player for NPCs
  /** The stage's depth settings (shared with the NPC manager). */
  private walk: WalkSettings = { yFactor: 1 };
  private walkableArea?: Position[];
  private onPositionChange?: (npcId: string, position: Position) => void;
  private currentDialogueIndex: number = 0; // Track which dialogue to show next
  private facingDirection: Direction; // Which direction this NPC faces
  /** Says ambientLines now and then (undefined if the NPC has none). */
  private chatter?: AmbientChatter;
  /** Where the stage put them. */
  private readonly home: Position;
  /** Their work spots, if they do rounds. */
  private rounds?: Rounds;

  constructor(data: NPCData, sprites: CharacterSprites) {
    // A copy, so walking about doesn't move them in the stage's own list.
    this.data = { ...data, position: { ...data.position } };
    this.home = { ...data.position };
    this.sprites = sprites;
    this.facingDirection = data.facingDirection || "down"; // Use specified direction or default to down
    this.idle = new IdleAnimator(NPC_IDLE, seedFrom(data.id));
    if (data.rounds && data.rounds.length > 1 && !data.seated) {
      const start = data.rounds.findIndex(
        (s) => s.x === data.position.x && s.y === data.position.y,
      );
      this.rounds = new Rounds(
        data.rounds,
        seededRandom(seedFrom(data.id) ^ 0x5eed),
        Math.max(0, start),
      );
    }
    if (data.ambientLines?.length) {
      this.chatter = new AmbientChatter(data.ambientLines, seedFrom(data.id));
    }

    // Create sprite with idle animation in the specified direction
    this.sprite = new Sprite(sprites[this.facingDirection].idle);

    // Set anchor to bottom center (0.5, 1.0) so sprite aligns naturally to ground
    this.sprite.anchor.set(0.5, 1.0);

    // Position the sprite
    this.sprite.x = data.position.x;
    this.sprite.y = data.position.y;

    // Initialize movement state
    this.movementState = {
      isMoving: false,
      startPosition: { x: data.position.x, y: data.position.y },
      targetPosition: { x: data.position.x, y: data.position.y },
      lastTime: 0,
      progress: 0,
      seconds: 0,
    };

    // Initialize animation state
    this.animationState = {
      currentFrame: "idle",
      frameStartTime: 0,
      frameDuration: 300, // 300ms per frame
      isWalking: false,
    };

    // Debug sprite properties
    console.log(`NPC ${data.name} created:`, {
      x: this.sprite.x,
      y: this.sprite.y,
      visible: this.sprite.visible,
      alpha: this.sprite.alpha,
      width: this.sprite.width,
      height: this.sprite.height,
      textureValid: !!sprites.down.idle,
      textureWidth: sprites.down.idle?.width,
      textureHeight: sprites.down.idle?.height,
    });
  }

  getSprite(): Sprite {
    return this.sprite;
  }

  getData(): NPCData {
    return { ...this.data };
  }

  getId(): string {
    return this.data.id;
  }

  getName(): string {
    return this.data.name;
  }

  /** What the player calls them before they've talked, if not their name. */
  getUnknownName(): string | undefined {
    return this.data.unknownName;
  }

  getPosition(): Position {
    return { x: this.sprite.x, y: this.sprite.y };
  }

  setPosition(position: Position): void {
    this.sprite.x = position.x;
    this.sprite.y = position.y;
    this.data.position = { ...position };
  }

  getDescription(): string {
    return this.data.description;
  }

  getDefaultAction(): string {
    return this.data.defaultAction || "talk";
  }

  /** Where the player stands to deal with them; it moves when they do. */
  getInteractionPoint(): Position {
    const point = this.data.interactionPoint;
    if (!point) return { x: this.sprite.x, y: this.sprite.y + 30 }; // just below
    return {
      x: point.x + this.sprite.x - this.home.x,
      y: point.y + this.sprite.y - this.home.y,
    };
  }

  // Get available dialogues
  getDialogues(): string[] {
    return this.data.dialogues || [];
  }

  // Get the next dialogue line (cycles through available dialogues)
  getNextDialogue(): string | null {
    const dialogues = this.getDialogues();
    if (dialogues.length === 0) {
      return null;
    }

    const dialogue = dialogues[this.currentDialogueIndex];
    this.currentDialogueIndex =
      (this.currentDialogueIndex + 1) % dialogues.length;

    console.log(
      `NPC ${this.data.name} dialogue: "${dialogue}" (${this.currentDialogueIndex}/${dialogues.length})`,
    );
    return dialogue;
  }

  // Get a random dialogue line
  getRandomDialogue(): string | null {
    const dialogues = this.getDialogues();
    if (dialogues.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * dialogues.length);
    const dialogue = dialogues[randomIndex];

    console.log(`NPC ${this.data.name} random dialogue: "${dialogue}"`);
    return dialogue;
  }

  // Reset dialogue index to start from beginning
  resetDialogueIndex(): void {
    this.currentDialogueIndex = 0;
  }

  // Check if NPC has any dialogues
  hasDialogues(): boolean {
    return this.getDialogues().length > 0;
  }

  // Get position where speech bubble should appear (above the NPC)
  getSpeechBubblePosition(): Position {
    return {
      x: this.sprite.x,
      y: speechAnchorY(this.sprite), // just above the NPC's head at any scale
    };
  }

  // Switch to talking animation (can be used when player interacts)
  startTalking(): void {
    if (this.currentFrame !== "talk") {
      this.currentFrame = "talk";
      this.talkStartTime = null;
      if (!this.animationState.isWalking) {
        this.sprite.texture = this.sprites[this.facingDirection].talk1;
      }
    }
  }

  // Return to idle animation
  stopTalking(): void {
    if (this.currentFrame !== "idle") {
      this.currentFrame = "idle";
      this.talkStartTime = null;
      if (!this.animationState.isWalking) {
        this.sprite.texture = this.sprites[this.facingDirection].idle;
      }
    }
  }

  isTalking(): boolean {
    return this.currentFrame === "talk";
  }

  private updateTalking(currentTime: number): void {
    if (this.talkStartTime === null) this.talkStartTime = currentTime;
    const frame = talkFrameAt(currentTime - this.talkStartTime);
    const texture = this.sprites[this.facingDirection][frame];
    if (this.sprite.texture !== texture) this.sprite.texture = texture;
  }

  // Set walkable area for pathfinding
  setWalkableArea(walkableArea: Position[]): void {
    this.walkableArea = walkableArea;
  }

  // Set callback for position updates (for depth manager integration)
  setPositionChangeCallback(
    callback: (npcId: string, position: Position) => void,
  ): void {
    this.onPositionChange = callback;
  }

  // Check if a position is walkable
  private isPositionWalkable(x: number, y: number): boolean {
    if (!this.walkableArea || this.walkableArea.length < 3) {
      return true; // If no walkable area defined, allow all positions
    }
    return this.isPointInPolygon(x, y, this.walkableArea);
  }

  // Point in polygon test (same as CharacterController)
  private isPointInPolygon(x: number, y: number, polygon: Position[]): boolean {
    let inside = false;
    const n = polygon.length;

    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = polygon[i].x;
      const yi = polygon[i].y;
      const xj = polygon[j].x;
      const yj = polygon[j].y;

      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }

    return inside;
  }

  // Move NPC to a target position
  moveTo(targetX: number, targetY: number): boolean {
    if (this.data.seated) return false;

    // Check if target position is walkable
    if (!this.isPositionWalkable(targetX, targetY)) {
      console.log(
        `NPC ${this.data.name} cannot move to (${targetX}, ${targetY}) - position is not walkable`,
      );
      return false;
    }
    return this.walkTo(targetX, targetY);
  }

  /** Start walking in a straight line (no walkable-area check). */
  private walkTo(targetX: number, targetY: number): boolean {
    // If already at target, don't start movement
    const currentX = this.sprite.x;
    const currentY = this.sprite.y;
    const threshold = 2; // 2 pixel threshold
    if (
      Math.abs(currentX - targetX) < threshold &&
      Math.abs(currentY - targetY) < threshold
    ) {
      return true;
    }

    // Horizontal and vertical motion run at the stage's speeds (vertical is
    // slower on deep stages) and finish together, like the player.
    const deltaX = targetX - currentX;
    const deltaY = targetY - currentY;
    const seconds = legSeconds(
      deltaX,
      deltaY,
      this.moveSpeed,
      this.walk.yFactor,
    );

    // Update movement state
    this.movementState = {
      isMoving: true,
      startPosition: { x: currentX, y: currentY },
      targetPosition: { x: targetX, y: targetY },
      lastTime: performance.now(),
      progress: 0,
      seconds,
    };

    // Face the way most of the walking time goes, as the player does
    // (they keep that facing when they arrive).
    if (Math.hypot(deltaX, deltaY) > 1) {
      this.facingDirection = facingFor(deltaX, deltaY, this.walk.yFactor);
    }

    // Start walking animation
    this.animationState.isWalking = true;
    this.animationState.currentFrame = "walk1";
    this.animationState.frameStartTime = performance.now();
    this.sprite.texture = this.sprites[this.facingDirection].walk1;

    console.log(
      `NPC ${this.data.name} moving from (${currentX.toFixed(1)}, ${currentY.toFixed(1)}) to (${targetX}, ${targetY}) facing ${this.facingDirection}`,
    );
    return true;
  }

  /** Use the stage's depth settings for walking. */
  setWalkSettings(walk: WalkSettings): void {
    this.walk = walk;
  }

  /** An ambient line to say now, or null (see AmbientChatter). */
  ambientLine(now: number, canSpeak: boolean): string | null {
    return this.chatter?.update(now, canSpeak) ?? null;
  }

  /** Hold off ambient lines for a while (e.g. after a conversation). */
  postponeChatter(now: number): void {
    this.chatter?.postpone(now);
  }

  // Check if NPC is currently moving
  isMoving(): boolean {
    return this.movementState.isMoving;
  }

  // Update movement and animation (should be called every frame)
  update(currentTime: number): void {
    this.updateRounds(currentTime);
    this.updateMovement(currentTime);
    this.updateAnimation(currentTime);
  }

  /** Does this NPC work between spots? */
  doesRounds(): boolean {
    return this.rounds !== undefined;
  }

  /** Something needs them: no setting off on their rounds before `until`. */
  holdRounds(until: number): void {
    this.rounds?.hold(until);
  }

  /**
   * The player is coming to deal with them: stop where they are and turn
   * to face the room (only NPCs on rounds; the rest keep their pose).
   */
  attend(now: number): void {
    if (!this.rounds) return;
    this.rounds.hold(now + ATTEND_MS);
    if (this.movementState.isMoving) {
      this.movementState.isMoving = false;
      this.animationState.isWalking = false;
      this.animationState.currentFrame = "idle";
    }
    this.facingDirection = "down";
    this.sprite.texture =
      this.currentFrame === "talk"
        ? this.sprites.down.talk1
        : this.sprites.down.idle;
  }

  /** Left alone and standing still: maybe set off for another spot. */
  private updateRounds(now: number): void {
    if (!this.rounds || this.movementState.isMoving) return;
    if (this.currentFrame === "talk") {
      this.rounds.hold(now + 1000);
      return;
    }
    const stop = this.rounds.next(now);
    if (stop) this.walkTo(stop.x, stop.y);
  }

  private updateMovement(currentTime: number): void {
    if (!this.movementState.isMoving) return;

    // Advance at the speed for the NPC's current size: smaller (further
    // away) means fewer screen pixels per second, as for the player.
    const state = this.movementState;
    const dt = Math.max(0, currentTime - state.lastTime) / 1000;
    state.lastTime = currentTime;
    const speed = speedFactorAt(this.walk.perspective, this.sprite.y);
    state.progress =
      state.seconds > 0
        ? Math.min(1, state.progress + (dt * speed) / state.seconds)
        : 1;
    const progress = state.progress;

    // Linear interpolation
    const x =
      this.movementState.startPosition.x +
      (this.movementState.targetPosition.x -
        this.movementState.startPosition.x) *
        progress;
    const y =
      this.movementState.startPosition.y +
      (this.movementState.targetPosition.y -
        this.movementState.startPosition.y) *
        progress;

    // Update sprite position
    this.sprite.x = x;
    this.sprite.y = y;

    // Update data position
    this.data.position.x = x;
    this.data.position.y = y;

    // Notify depth manager of position change
    if (this.onPositionChange) {
      this.onPositionChange(this.data.id, { x, y });
    }

    // Check if movement is complete
    if (progress >= 1.0) {
      this.movementState.isMoving = false;
      this.animationState.isWalking = false;
      this.animationState.currentFrame = "idle";
      if (this.rounds) this.facingDirection = this.rounds.arrived(currentTime);
      this.sprite.texture = this.sprites[this.facingDirection].idle;
      console.log(
        `NPC ${this.data.name} arrived at (${this.sprite.x.toFixed(1)}, ${this.sprite.y.toFixed(1)})`,
      );
    }
  }

  private updateAnimation(currentTime: number): void {
    if (!this.animationState.isWalking && this.currentFrame === "talk") {
      this.updateTalking(currentTime);
      this.idleActive = false;
      return;
    }

    if (!this.animationState.isWalking) {
      // Standing still: blinks and random fidgets.
      if (!this.idleActive) {
        this.idle.reset(currentTime);
        this.idleActive = true;
      }
      const state = this.idle.frameAt(currentTime);
      const direction = state.faceCamera ? "down" : this.facingDirection;
      const texture = this.sprites[direction][state.frame];
      if (this.sprite.texture !== texture) this.sprite.texture = texture;
      this.animationState.currentFrame = "idle";
      return;
    }
    this.idleActive = false;

    // Handle walking animation frames
    const elapsed = currentTime - this.animationState.frameStartTime;

    if (elapsed >= this.animationState.frameDuration) {
      // Next frame of the four-frame walk cycle
      const cycle = ["walk1", "walk2", "walk3", "walk4"] as const;
      const index = cycle.indexOf(
        this.animationState.currentFrame as (typeof cycle)[number],
      );
      const next = cycle[(index + 1) % cycle.length];
      this.animationState.currentFrame = next;
      this.sprite.texture = this.sprites[this.facingDirection][next];

      this.animationState.frameStartTime = currentTime;
    }
  }

  // Get bounding box for click detection
  getBounds(): { x: number; y: number; width: number; height: number } {
    // In world coordinates, like clicks (the sprite's own getBounds() is in
    // screen coordinates, which differ once the stage has scrolled).
    const { x, y, width, height, anchor } = this.sprite;
    return { x: x - width * anchor.x, y: y - height * anchor.y, width, height };
  }

  /**
   * Is a point on the NPC? Uses the drawn pixels of the current frame (with
   * a one-pixel margin) so the empty space around the character doesn't
   * block clicks on things behind it; falls back to the sprite rectangle.
   */
  containsPoint(x: number, y: number): boolean {
    const bounds = this.getBounds();
    const inBounds =
      x >= bounds.x &&
      x <= bounds.x + bounds.width &&
      y >= bounds.y &&
      y <= bounds.y + bounds.height;
    if (!inBounds) return false;

    const rows = pixelRowsFor(this.sprite.texture);
    if (!rows) return true;
    return spriteHit(
      rows,
      {
        x: this.sprite.x,
        y: this.sprite.y,
        anchorX: this.sprite.anchor.x,
        anchorY: this.sprite.anchor.y,
        textureWidth: this.sprite.texture.width,
        textureHeight: this.sprite.texture.height,
        scaleX: this.sprite.scale.x,
        scaleY: this.sprite.scale.y,
      },
      x,
      y,
    );
  }

  // Cleanup when NPC is removed
  destroy(): void {
    if (this.sprite.parent) {
      this.sprite.parent.removeChild(this.sprite);
    }
    this.sprite.destroy();
  }
}
