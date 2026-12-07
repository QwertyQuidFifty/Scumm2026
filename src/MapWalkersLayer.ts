/**
 * Draws the people walking the overworld map (see navigation/mapWalkers.ts):
 * the street's passers-by, shrunk to the player's size on the map. They
 * are only scenery: nothing here takes clicks or hovers.
 */
import { Renderer, Sprite } from "pixi.js";
import type { DepthManager } from "./DepthManager";
import { seededRandom } from "./IdleAnimation";
import { MapWalkers } from "./navigation/mapWalkers";
import { PASSER_BY_TYPES } from "./passersByLines";
import type { CharacterSprites, SpriteGenerator } from "./SpriteGenerator";
import type { Position } from "./types";

const WALK = ["walk1", "walk2", "walk3", "walk4"] as const;
/** A walk frame at the player's speed; slower walkers step slower. */
const FRAME_MS = 210;
const PLAYER_SPEED = 180;
/** Longer pauses (a hidden tab) are skipped rather than caught up on. */
const MAX_STEP_MS = 100;

export class MapWalkersLayer {
  private readonly walkers: MapWalkers;
  private readonly sprites = new Map<number, Sprite>();
  private lastTime = performance.now();

  constructor(
    routes: Position[][],
    doors: Position[],
    private readonly scale: number,
    private readonly depth: DepthManager,
    private readonly looks: Map<string, CharacterSprites>,
  ) {
    const types = PASSER_BY_TYPES.filter((t) => looks.has(t));
    this.walkers = new MapWalkers(
      routes,
      doors,
      types,
      seededRandom(Date.now()),
    );
    this.walkers.reset();
    this.draw(this.lastTime);
  }

  /** The looks of everyone who might be about (made once, then shared). */
  static makeLooks(
    generator: SpriteGenerator,
    renderer: Renderer,
  ): Map<string, CharacterSprites> {
    const looks = new Map<string, CharacterSprites>();
    for (const type of PASSER_BY_TYPES) {
      looks.set(type, generator.generateNPCSpritesWithRenderer(renderer, type));
    }
    return looks;
  }

  update(now: number): void {
    const dt = Math.min(MAX_STEP_MS, Math.max(0, now - this.lastTime));
    this.lastTime = now;
    this.walkers.update(dt);
    this.draw(now);
  }

  destroy(): void {
    for (const [id, sprite] of this.sprites) {
      this.depth.unregisterSprite(depthId(id));
      sprite.destroy();
    }
    this.sprites.clear();
  }

  private draw(now: number): void {
    // Gone into a place
    const present = new Set(this.walkers.people.map((p) => p.id));
    for (const [id, sprite] of this.sprites) {
      if (present.has(id)) continue;
      this.depth.unregisterSprite(depthId(id));
      sprite.destroy();
      this.sprites.delete(id);
    }
    for (const person of this.walkers.people) {
      const look = this.looks.get(person.type);
      if (!look) continue;
      const frames = look[person.facing];
      const walking = person.path.length > 0;
      const step =
        Math.floor((now * person.speed) / PLAYER_SPEED / FRAME_MS) %
        WALK.length;
      const texture = walking ? frames[WALK[step]] : frames.idle;

      let sprite = this.sprites.get(person.id);
      if (!sprite) {
        sprite = new Sprite(texture);
        sprite.anchor.set(0.5, 1);
        sprite.scale.set(this.scale);
        sprite.eventMode = "none";
        this.sprites.set(person.id, sprite);
        this.depth.registerSprite(
          depthId(person.id),
          sprite,
          person.position.y,
          "npc",
        );
      }
      sprite.texture = texture;
      sprite.alpha = person.alpha;
      sprite.x = Math.round(person.position.x);
      sprite.y = Math.round(person.position.y);
      this.depth.updateSpritePosition(depthId(person.id), person.position.y);
    }
  }
}

const depthId = (id: number) => `map-walker-${id}`;
