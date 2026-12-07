import {
  CanvasSource,
  Container,
  Renderer,
  Sprite,
  Texture,
  TilingSprite,
} from "pixi.js";
import { findLights, lightState, type MapLight } from "./mapLights";
import { HAZE_LEVELS, hazeMask } from "./haze";

interface LightSprites {
  light: MapLight;
  /** Additive copies of its pixels, brightening it. */
  boost: Sprite[];
  /** Dark copies of its pixels, for a broken light going out. */
  dark: Sprite[];
  /** The four arms of a sparkle's star. */
  star: Sprite[];
}

/** A haze layer: its pattern and how it drifts. */
interface HazeDef {
  cell: number;
  seed: number;
  cover: number;
  alpha: number;
  /** Drift, in world units per second. */
  vx: number;
  vy: number;
}

const HAZE: HazeDef[] = [
  { cell: 96, seed: 3, cover: 0.45, alpha: 0.3, vx: 7, vy: 1.5 },
  { cell: 48, seed: 11, cover: 0.35, alpha: 0.2, vx: 12, vy: -1 },
];
const HAZE_TINT = 0x9a8cb8;
const DARK = 0x18121f;

/**
 * Life for the overworld map: the painted lights twinkle and haze drifts
 * over the rooftops. Lights are picked out of the background itself, so
 * the twinkling sits exactly on them; everything is drawn in whole art
 * pixels to keep the pixel-art look.
 */
export class MapAmbienceLayer {
  /** The lights, just above the background. */
  readonly lights = new Container();
  /** The haze, above the lights and below the characters. */
  readonly haze = new Container();
  private readonly parts: LightSprites[] = [];
  private readonly hazes: { sprite: TilingSprite; def: HazeDef }[] = [];
  private readonly textures: Texture[] = [];
  /** World units per art pixel. */
  private readonly pixel: number;

  /**
   * @param background the map picture, one texel per art pixel
   * @param area the size the picture is drawn at
   */
  constructor(
    renderer: Renderer,
    background: Texture,
    area: { width: number; height: number },
  ) {
    const { pixels, width, height } = renderer.extract.pixels(background);
    this.pixel = area.width / width;
    const p = this.pixel;

    const square = (x: number, y: number, tint: number): Sprite => {
      const s = new Sprite(Texture.WHITE);
      s.x = x * p;
      s.y = y * p;
      s.width = p;
      s.height = p;
      s.tint = tint;
      s.alpha = 0;
      return s;
    };

    for (const light of findLights(pixels, width, height)) {
      const boost = light.pixels.map(([x, y]) => square(x, y, light.color));
      for (const s of boost) s.blendMode = "add";
      const dark = light.broken
        ? light.pixels.map(([x, y]) => square(x, y, DARK))
        : [];
      const [cx, cy] = light.centre;
      const star = light.broken
        ? []
        : [
            [cx - 1, cy],
            [cx + 1, cy],
            [cx, cy - 1],
            [cx, cy + 1],
          ].map(([x, y]) => {
            const s = square(x, y, light.color);
            s.blendMode = "add";
            return s;
          });
      this.lights.addChild(...dark, ...boost, ...star);
      this.parts.push({ light, boost, dark, star });
    }

    for (const def of HAZE) {
      const texture = hazeTexture(width, height, def);
      this.textures.push(texture);
      const sprite = new TilingSprite({
        texture,
        width: area.width,
        height: area.height,
      });
      sprite.tileScale.set(p);
      sprite.tint = HAZE_TINT;
      sprite.alpha = def.alpha;
      this.haze.addChild(sprite);
      this.hazes.push({ sprite, def });
    }
  }

  /** Animate for the current time (ms). */
  update(timeMs: number): void {
    for (const { light, boost, dark, star } of this.parts) {
      const state = lightState(light, timeMs);
      for (const s of boost) s.alpha = state.boost * 0.7;
      for (const s of dark) s.alpha = state.out * 0.85;
      for (const s of star) s.alpha = state.star * 0.55;
    }
    // Drift in whole art pixels, so the haze stays on the pixel grid.
    const p = this.pixel;
    for (const { sprite, def } of this.hazes) {
      const seconds = timeMs / 1000;
      sprite.tilePosition.set(
        Math.round((seconds * def.vx) / p) * p,
        Math.round((seconds * def.vy) / p) * p,
      );
    }
  }

  destroy(): void {
    this.lights.destroy({ children: true });
    this.haze.destroy({ children: true });
    for (const t of this.textures) t.destroy(true);
    this.parts.length = 0;
    this.hazes.length = 0;
  }
}

function hazeTexture(width: number, height: number, def: HazeDef): Texture {
  // The pattern's size: whole patches, so it wraps without a seam.
  const w = Math.ceil(width / def.cell) * def.cell;
  const h = Math.ceil(height / def.cell) * def.cell;
  const mask = hazeMask(w, h, def.cell, def.seed, def.cover);
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    const a = Math.round((mask[i] / HAZE_LEVELS) * 255);
    data.set([255, 255, 255, a], i * 4);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.putImageData(new ImageData(data, w, h), 0, 0);
  return new Texture({
    source: new CanvasSource({
      resource: canvas,
      scaleMode: "nearest",
      addressMode: "repeat",
    }),
  });
}
