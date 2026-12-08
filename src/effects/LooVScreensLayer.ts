import { Container, Graphics } from "pixi.js";
import {
  PIXEL_GLYPH_H,
  pixelTextCells,
  pixelTextWidth,
} from "../sprites/pixelFont";
import { VR_LAYOUT, VR_PIXEL } from "../stages/vrRestroomLayout";
import {
  MIRROR_ADS,
  TICKER_TEXT,
  mirrorAdShowing,
  mirrorStart,
  mirrorStep,
  tickerX,
  type MirrorState,
} from "./looVScreens";

const TICKER_COLOR = 0xffffff;
const AD_BACK = 0x2a1f5a;
const AD_LINE_COLORS = [0xfff2a8, 0xff7ac8, 0x8ff0ff];
const AD_LINE_GAP = 2;

/**
 * The LooV's banner ticker and mirror ads, drawn in art pixels over the
 * room's background (scaled up like it).
 */
export class LooVScreensLayer {
  readonly container = new Container();
  private readonly ticker = new Graphics();
  private readonly mirror = new Graphics();
  private readonly tickerCells = pixelTextCells(TICKER_TEXT);
  private lastTickerX = Number.NaN;
  private mirrorState?: MirrorState;
  private adShown: number | null = null;
  private readonly rand: () => number;

  constructor(rand: () => number = Math.random) {
    this.rand = rand;
    this.container.scale.set(VR_PIXEL);
    this.container.eventMode = "none";
    this.container.addChild(this.ticker, this.mirror);
  }

  update(timeMs: number): void {
    this.drawTicker(timeMs);
    this.mirrorState = this.mirrorState
      ? mirrorStep(this.mirrorState, timeMs, this.rand)
      : mirrorStart(timeMs, this.rand);
    const showing = mirrorAdShowing(this.mirrorState, timeMs)
      ? this.mirrorState.ad
      : null;
    if (showing !== this.adShown) this.drawMirror(showing);
  }

  private drawTicker(timeMs: number): void {
    const b = VR_LAYOUT.banner;
    const left = b.x0 + 2;
    const right = b.x1 - 2;
    const x = tickerX(timeMs, right - left + 1);
    if (x === this.lastTickerX) return;
    this.lastTickerX = x;
    const g = this.ticker.clear();
    const top = b.y0 + 5;
    for (const [cx, cy] of this.tickerCells) {
      const px = left + x + cx;
      if (px >= left && px <= right) g.rect(px, top + cy, 1, 1);
    }
    g.fill(TICKER_COLOR);
  }

  private drawMirror(ad: number | null): void {
    this.adShown = ad;
    const g = this.mirror.clear();
    if (ad === null) return;
    const m = VR_LAYOUT.mirror;
    const inner = { x0: m.x0 + 1, y0: m.y0 + 1, x1: m.x1 - 1, y1: m.y1 - 1 };
    g.rect(
      inner.x0,
      inner.y0,
      inner.x1 - inner.x0 + 1,
      inner.y1 - inner.y0 + 1,
    ).fill(AD_BACK);
    // Scanlines, so it reads as a screen.
    for (let y = inner.y0 + 1; y <= inner.y1; y += 3)
      g.rect(inner.x0, y, inner.x1 - inner.x0 + 1, 1);
    g.fill({ color: 0x000000, alpha: 0.25 });

    const lines = MIRROR_ADS[ad];
    const height =
      lines.length * PIXEL_GLYPH_H + (lines.length - 1) * AD_LINE_GAP;
    let y = Math.round((inner.y0 + inner.y1 + 1 - height) / 2);
    lines.forEach((line, i) => {
      const x = Math.round(
        (inner.x0 + inner.x1 + 1 - pixelTextWidth(line)) / 2,
      );
      for (const [cx, cy] of pixelTextCells(line)) g.rect(x + cx, y + cy, 1, 1);
      g.fill(AD_LINE_COLORS[i % AD_LINE_COLORS.length]);
      y += PIXEL_GLYPH_H + AD_LINE_GAP;
    });
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
