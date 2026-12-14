import { Container, Graphics } from "pixi.js";
import { mapBattleAt, type MapBattleLayout } from "./mapBattle";

/** Redrawn this often: choppy on purpose, like the sprites' own frames. */
const FRAME_MS = 66;

/** Draws the scrapyard siege on the map. What shows when is in mapBattle. */
export class MapBattleLayer {
  readonly container = new Container();
  private readonly g = new Graphics();
  private readonly layout: MapBattleLayout;
  private readonly pixel: number;
  private frame = -1;

  /** @param pixel world units per art pixel */
  constructor(layout: MapBattleLayout, pixel: number) {
    this.layout = layout;
    this.pixel = pixel;
    this.container.eventMode = "none";
    this.container.scale.set(pixel);
    this.container.addChild(this.g);
  }

  update(timeMs: number): void {
    const frame = Math.floor(timeMs / FRAME_MS);
    if (frame === this.frame) return;
    this.frame = frame;
    this.g.clear();
    const dots = mapBattleAt(this.layout, frame * FRAME_MS, this.pixel);
    for (const { x, y, color, alpha } of dots) {
      this.g.rect(x, y, 1, 1).fill({ color, alpha });
    }
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
