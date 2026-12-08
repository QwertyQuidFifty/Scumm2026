/**
 * Draws a jack-in frame (see jackIn.ts) over the game area: scanlines and
 * blocks of pixel noise, a black fade, a white flash and the typed status
 * line. It swallows clicks while it is up.
 */
import { Container, Graphics, Text } from "pixi.js";
import type { JackFrame } from "./jackIn";

const NOISE_COLORS = [0x45e6e6, 0xff7ac8, 0xffffff, 0x9a8cc8, 0x101018];

export class JackInOverlay {
  readonly container = new Container();
  private readonly noise = new Graphics();
  private readonly dark = new Graphics();
  private readonly flash = new Graphics();
  private readonly text: Text;

  constructor(
    private readonly width: number,
    private readonly height: number,
  ) {
    this.container.eventMode = "static"; // swallow clicks
    this.container.hitArea = { contains: () => true };
    this.dark.rect(0, 0, width, height).fill(0x000000);
    this.flash.rect(0, 0, width, height).fill(0xffffff);
    this.text = new Text({
      text: "",
      style: {
        fontFamily: "monospace",
        fontSize: 28,
        fill: 0x45e6e6,
        letterSpacing: 2,
      },
    });
    this.text.anchor.set(0.5);
    this.text.position.set(width / 2, height / 2);
    this.container.addChild(this.dark, this.noise, this.text, this.flash);
  }

  draw(frame: JackFrame): void {
    this.dark.alpha = frame.dark;
    this.flash.alpha = frame.flash;
    this.text.text = frame.text;
    const g = this.noise.clear();
    if (frame.noise <= 0) return;
    // Scanlines, darker as the noise builds.
    for (let y = 40; y < this.height; y += 4)
      g.rect(0, y, this.width, 2).fill({
        color: 0x000000,
        alpha: 0.5 * frame.noise,
      });
    // Torn rows: strips of the scene's colours, shifted sideways.
    const strips = Math.round(14 * frame.noise);
    for (let i = 0; i < strips; i++) {
      const y = 40 + Math.random() * (this.height - 40);
      const h = 4 + Math.random() * 18;
      const x = Math.random() * this.width * 0.6;
      g.rect(x, y, this.width * (0.2 + Math.random() * 0.5), h).fill({
        color: NOISE_COLORS[i % NOISE_COLORS.length],
        alpha: 0.35 + 0.4 * frame.noise,
      });
    }
    // Big pixel blocks.
    const blocks = Math.round(90 * frame.noise);
    for (let i = 0; i < blocks; i++) {
      const size = 8 * (1 + Math.floor(Math.random() * 3));
      g.rect(
        Math.floor((Math.random() * this.width) / 8) * 8,
        40 + Math.floor((Math.random() * (this.height - 40)) / 8) * 8,
        size,
        size,
      ).fill({
        color: NOISE_COLORS[Math.floor(Math.random() * NOISE_COLORS.length)],
        alpha: 0.7,
      });
    }
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
