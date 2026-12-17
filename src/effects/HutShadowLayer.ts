import { Container, Graphics } from "pixi.js";
import { hutShadowAt, shadowPixels, type ArtBox } from "./hutShadow";

/** Redrawn this often: choppy on purpose, like the sprites' own frames. */
const FRAME_MS = 66;
const SHADOW = 0x1c0e08;
/** Barely there. */
const ALPHA = 0.45;

/** Draws the shadow in the hut window. What it does is in hutShadow. */
export class HutShadowLayer {
  readonly container = new Container();
  private readonly g = new Graphics();
  private readonly window: ArtBox;
  private frame = -1;
  private speaking = false;

  /** @param pixel world units per art pixel */
  constructor(window: ArtBox, pixel: number) {
    this.window = window;
    this.container.eventMode = "none";
    this.container.scale.set(pixel);
    this.container.addChild(this.g);
  }

  /** It's talking to the brush, or has stopped. */
  setSpeaking(speaking: boolean): void {
    this.speaking = speaking;
    this.frame = -1;
  }

  update(timeMs: number): void {
    const frame = Math.floor(timeMs / FRAME_MS);
    if (frame === this.frame) return;
    this.frame = frame;
    this.g.clear();
    const now = hutShadowAt(this.window, frame * FRAME_MS, this.speaking);
    for (const [x, y] of shadowPixels(this.window, now)) {
      this.g.rect(x, y, 1, 1);
    }
    this.g.fill({ color: SHADOW, alpha: ALPHA });
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
