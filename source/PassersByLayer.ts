/**
 * Draws the street's passers-by (see navigation/passersby.ts): their walk
 * frames, size, fade and place in the depth order, and which of them is
 * under the pointer.
 */
import { Renderer, Sprite } from "pixi.js";
import type { DepthManager } from "./DepthManager";
import { seededRandom } from "./IdleAnimation";
import {
  PassersBy,
  type PasserBy,
  type StreetPath,
} from "./navigation/passersby";
import { PASSER_BY_TYPES, PASSERS_BY } from "./passersByLines";
import {
  pixelRowsFor,
  type CharacterSprites,
  type SpriteGenerator,
} from "./SpriteGenerator";
import { spriteHit } from "./sprites/hitTest";
import type { Position } from "./types";

const WALK = ["walk1", "walk2", "walk3", "walk4"] as const;
const FRAME_MS = 210;
/** Longer pauses (a hidden tab) are skipped rather than caught up on. */
const MAX_STEP_MS = 100;
/** Too faint to click. */
const MIN_CLICK_ALPHA = 0.6;

export class PassersByLayer {
  private readonly walkers: PassersBy;
  private readonly depth: DepthManager;
  private readonly stageId: string;
  private readonly looks = new Map<string, CharacterSprites>();
  private readonly sprites = new Map<number, Sprite>();
  private readonly nextLine = new Map<string, number>();
  private active = false;
  private lastTime = 0;

  constructor(
    stageId: string,
    path: StreetPath,
    depth: DepthManager,
    generator: SpriteGenerator,
    renderer: Renderer,
  ) {
    this.stageId = stageId;
    this.depth = depth;
    const random = seededRandom(Date.now());
    this.walkers = new PassersBy(path, PASSER_BY_TYPES, random);
    for (const type of PASSER_BY_TYPES) {
      this.looks.set(
        type,
        generator.generateNPCSpritesWithRenderer(renderer, type),
      );
    }
  }

  /** The player has arrived in a stage. */
  enterStage(stageId: string, prewarm: boolean): void {
    this.active = stageId === this.stageId;
    this.walkers.reset(this.active && prewarm);
    this.draw(performance.now());
  }

  update(now: number, canSpawn: boolean, player?: Position): void {
    const dt = Math.min(MAX_STEP_MS, Math.max(0, now - this.lastTime));
    this.lastTime = now;
    if (!this.active) return;
    this.walkers.update(dt, canSpawn, player);
    this.draw(now);
  }

  getSprites(): Sprite[] {
    return [...this.sprites.values()];
  }

  spriteOf(id: number): Sprite | undefined {
    return this.sprites.get(id);
  }

  /** The nearest passer-by drawn at a point. */
  at(x: number, y: number): PasserBy | undefined {
    return this.walkers.people
      .filter((p) => p.alpha >= MIN_CLICK_ALPHA && this.hits(p, x, y))
      .sort((a, b) => b.position.y - a.position.y)[0];
  }

  /** What this kind of person says next when bothered. */
  brushOff(type: string): string {
    const { brushOffs } = PASSERS_BY[type];
    const i = this.nextLine.get(type) ?? 0;
    this.nextLine.set(type, (i + 1) % brushOffs.length);
    return brushOffs[i];
  }

  private hits(person: PasserBy, x: number, y: number): boolean {
    const sprite = this.sprites.get(person.id);
    const rows = sprite && pixelRowsFor(sprite.texture);
    if (!sprite || !rows) return false;
    return spriteHit(
      rows,
      {
        x: sprite.x,
        y: sprite.y,
        anchorX: sprite.anchor.x,
        anchorY: sprite.anchor.y,
        textureWidth: sprite.texture.width,
        textureHeight: sprite.texture.height,
        scaleX: sprite.scale.x,
        scaleY: sprite.scale.y,
      },
      x,
      y,
    );
  }

  private draw(now: number): void {
    const present = new Set(this.walkers.people.map((p) => p.id));
    for (const [id, sprite] of this.sprites) {
      if (present.has(id)) continue;
      this.depth.unregisterSprite(`passer-by-${id}`);
      sprite.destroy();
      this.sprites.delete(id);
    }
    for (const person of this.walkers.people) {
      const look = this.looks.get(person.type);
      if (!look) continue;
      const frames = look[person.heading === "near" ? "down" : "up"];
      const step = Math.floor((now * person.pace) / FRAME_MS) % WALK.length;
      const texture = frames[WALK[step]];
      const depthId = `passer-by-${person.id}`;
      let sprite = this.sprites.get(person.id);
      if (!sprite) {
        sprite = new Sprite(texture);
        sprite.anchor.set(0.5, 1);
        this.sprites.set(person.id, sprite);
        this.depth.registerSprite(depthId, sprite, person.position.y, "npc");
      }
      sprite.texture = texture;
      sprite.x = person.position.x;
      sprite.y = person.position.y;
      sprite.scale.set(person.scale);
      sprite.alpha = person.alpha;
      this.depth.updateSpritePosition(depthId, person.position.y);
    }
  }
}
