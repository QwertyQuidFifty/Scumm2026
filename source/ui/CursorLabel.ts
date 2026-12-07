import { Text, TextStyle } from "pixi.js";
import { labelText, placeCursorLabel, type Box } from "./cursorLabelPlacement";

/**
 * A name shown just above the pointer (the map's place names), in the
 * game's lettering. Screen coordinates; add it above the game world.
 */
export class CursorLabel {
  readonly text: Text;
  private readonly bounds: Box;

  constructor(bounds: Box) {
    this.bounds = bounds;
    this.text = new Text({
      text: "",
      style: new TextStyle({
        fontFamily: "Courier New",
        fontSize: 26,
        fontWeight: "bold",
        fill: 0xf2ecff,
        stroke: { color: 0x000000, width: 4 },
      }),
    });
    this.text.eventMode = "none";
    this.text.visible = false;
  }

  /** Show a name over the pointer at (x, y), screen coordinates. */
  show(name: string, x: number, y: number): void {
    const text = labelText(name);
    if (this.text.text !== text) this.text.text = text;
    const at = placeCursorLabel(
      { x, y },
      { width: this.text.width, height: this.text.height },
      this.bounds,
    );
    this.text.position.set(at.x, at.y);
    this.text.visible = true;
  }

  hide(): void {
    this.text.visible = false;
  }
}
