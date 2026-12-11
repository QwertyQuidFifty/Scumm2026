import { Container, Graphics, Text, TextStyle } from "pixi.js";
import { DialogueResponse } from "./DialogueTree";
import {
  MOUSE_CHOICES,
  TOUCH_ROW_GAP,
  rowAt,
  touchChoices,
  type ChoiceStyle,
} from "./dialogueLayout";
import { isTouchUi } from "./input/touch";

export class DialogueUI {
  private container: Container;
  private background: Graphics;
  private responseTexts: Text[] = [];
  private selectedIndex: number = -1;
  private hoveredIndex: number = -1;
  private responses: DialogueResponse[] = [];
  private onResponseSelected?: (responseId: string) => void;

  private readonly maxResponses = 4;
  private readonly responseHeight = 25;
  private readonly padding = 10;
  private readonly backgroundColor = 0x000000;
  private readonly borderColor = 0x666666;
  private readonly selectedColor = 0x333333;
  private readonly textColor = 0xffffff;
  private readonly selectedTextColor = 0xffff00;

  /** Where each choice's row starts and how tall it is (local y). */
  private rowTops: number[] = [];
  private rowHeights: number[] = [];
  /** The row a press went down on: it's picked only if it lifts there. */
  private pressedIndex = -1;

  private readonly gameHeight: number;
  /** Light scenes (the LooV) get a dark box behind the choices. */
  private boxed = false;

  constructor(_gameWidth: number, gameHeight: number) {
    this.gameHeight = gameHeight;
    this.container = new Container();

    // Create background
    this.background = new Graphics();
    this.container.addChild(this.background);

    // Position at bottom of game area (above action bar space)
    const uiHeight = this.maxResponses * this.responseHeight + this.padding * 2;
    this.container.x = 0;
    this.container.y = gameHeight - uiHeight - 40; // 40px above for action bar
    this.container.visible = false;

    console.log(
      `DialogueUI positioned at y=${this.container.y}, height=${uiHeight}`,
    );
  }

  // Show dialogue responses
  showResponses(responses: DialogueResponse[]): void {
    this.responses = responses;
    this.selectedIndex = -1; // No default selection\n    this.hoveredIndex = -1; // No default hover

    this.pressedIndex = -1;
    this.clearResponseTexts();
    this.createResponseTexts();
    this.updateBackground();
    this.updateSelection();

    this.container.visible = true;
    console.log(`Showing ${responses.length} dialogue responses`);
  }

  /** Whether the choices sit on a dark box (for scenes with light floors). */
  setBoxed(boxed: boolean): void {
    this.boxed = boxed;
  }

  // Hide dialogue UI
  hide(): void {
    this.container.visible = false;
    this.clearResponseTexts();
    this.responses = [];
    this.selectedIndex = -1;
    console.log("Dialogue UI hidden");
  }

  // Hide response options but keep the dialogue UI container visible
  hideResponses(): void {
    this.clearResponseTexts();
    this.background.clear(); // no empty box while the other person talks
    const selection = this.container.getChildByName("selection");
    if (selection) this.container.removeChild(selection);
    this.responses = [];
    this.selectedIndex = -1;
    this.hoveredIndex = -1;
    console.log("Dialogue response options hidden");
  }

  // Set response selection callback
  setOnResponseSelected(callback: (responseId: string) => void): void {
    this.onResponseSelected = callback;
  }

  // Handle keyboard input for selection
  handleKeyInput(key: string): boolean {
    if (!this.container.visible || this.responses.length === 0) {
      return false;
    }

    switch (key) {
      case "arrowup": // InputManager reports key names in lower case
      case "w":
        this.moveSelection(-1);
        return true;
      case "arrowdown":
      case "s":
        this.moveSelection(1);
        return true;
      case "enter":
      case " ": // Space key
        this.selectCurrentResponse();
        return true;
      default:
        // 1-9 choose that response.
        if (/^[1-9]$/.test(key)) {
          this.selectResponseByIndex(Number(key) - 1);
          return true;
        }
        return false;
    }
  }

  // Handle mouse click on response
  handleClick(_x: number, y: number): boolean {
    if (!this.container.visible) {
      return false;
    }

    // Convert to local coordinates
    const localY = y - this.container.y;
    const responseIndex = rowAt(this.rowTops, this.rowHeights, localY);
    const pressed = this.pressedIndex;
    this.pressedIndex = -1;
    // Lifted on a different row from the one pressed: pick nothing.
    if (pressed >= 0 && pressed !== responseIndex) {
      this.hoveredIndex = -1;
      this.updateSelection();
      return true;
    }

    if (responseIndex >= 0 && responseIndex < this.responses.length) {
      this.selectedIndex = responseIndex;
      this.updateSelection();
      this.selectCurrentResponse();
      return true;
    }

    return false;
  }

  // Get container for adding to stage
  getContainer(): Container {
    return this.container;
  }

  // Check if dialogue UI is visible
  isVisible(): boolean {
    return this.container.visible;
  }

  private clearResponseTexts(): void {
    this.responseTexts.forEach((text) => {
      this.container.removeChild(text);
      text.destroy();
    });
    this.responseTexts = [];
  }

  private createResponseTexts(): void {
    const style = this.choiceStyle();
    const textStyle: Partial<TextStyle> = {
      fontFamily: "monospace",
      fontSize: style.fontSize,
      fill: this.textColor,
      ...(style.wrap
        ? { wordWrap: true, wordWrapWidth: this.wrapWidth(), breakWords: true }
        : {}),
    };

    this.rowTops = [];
    this.rowHeights = [];
    let top = this.padding;
    this.responses.forEach((response, index) => {
      const text = new Text(`${index + 1}. ${response.text}`, textStyle);
      text.x = this.padding + 20; // Shifted 20px to the right
      const height = style.wrap
        ? text.height + style.rowGap
        : this.responseHeight;
      // Wrapped rows: the text sits in the middle of its taller row.
      text.y = style.wrap ? top + style.rowGap / 2 : top;
      this.rowTops.push(top);
      this.rowHeights.push(height);
      top += height;

      // Enable interactive events for hover
      text.eventMode = "static";
      text.cursor = "pointer";

      // Add hover event listeners
      text.on("pointerenter", () => {
        this.hoveredIndex = index;
        this.updateSelection();
      });

      text.on("pointerleave", () => {
        this.hoveredIndex = -1;
        this.updateSelection();
      });

      // Pressing a choice lights it; it's picked when the press lifts on
      // the same row (handleClick), so sliding off picks nothing.
      text.on("pointerdown", () => {
        this.pressedIndex = index;
        this.hoveredIndex = index;
        this.updateSelection();
      });

      this.container.addChild(text);
      this.responseTexts.push(text);
    });
  }

  private wrapWidth(): number {
    return 1024 - (this.padding + 20) * 2;
  }

  /** Mouse: as always. Touch: the biggest text whose rows fit. */
  private choiceStyle(): ChoiceStyle {
    if (!isTouchUi()) return MOUSE_CHOICES;
    const lines = this.responses.map((r, i) => `${i + 1}. ${r.text}`);
    return touchChoices((fontSize) => {
      const style = new TextStyle({
        fontFamily: "monospace",
        fontSize,
        wordWrap: true,
        wordWrapWidth: this.wrapWidth(),
        breakWords: true,
      });
      return lines.reduce((sum, line) => {
        const text = new Text(line, style);
        const h = text.height;
        text.destroy();
        return sum + h + TOUCH_ROW_GAP;
      }, this.padding * 2);
    }, this.gameHeight);
  }

  /** The choices' total height. */
  private rowsHeight(): number {
    return this.rowHeights.reduce((a, b) => a + b, 0);
  }

  private updateBackground(): void {
    const width = 1024; // Full game area width
    const height = Math.max(this.rowsHeight() + this.padding * 2, 60);

    // Long lists start higher up, so the last choice stays on screen.
    const usual =
      this.gameHeight -
      (this.maxResponses * this.responseHeight + this.padding * 2) -
      40;
    this.container.y = Math.min(usual, this.gameHeight - height);

    this.background.clear();
    if (!this.boxed) return; // dark scenes: choices float over the scene

    // A dark box with a border, so choices read on light floors.
    this.background
      .rect(0, 0, width, height)
      .fill({ color: this.backgroundColor, alpha: 0.9 })
      .stroke({ width: 1, color: this.borderColor });

    console.log(`Updated dialogue background: ${width}x${height}`);
  }

  private updateSelection(): void {
    // Remove old selection background
    const oldSelection = this.container.getChildByName("selection");
    if (oldSelection) {
      this.container.removeChild(oldSelection);
    }

    this.responseTexts.forEach((text, index) => {
      if (index === this.hoveredIndex) {
        // Yellow highlight on hover
        text.style.fill = this.selectedTextColor;
        if (!this.boxed) return;

        // Draw hover background
        const selectionBg = new Graphics()
          .rect(
            this.padding + 15, // Adjusted for right shift
            this.rowTops[index] - 2,
            1024 - this.padding * 2 - 10,
            this.rowHeights[index],
          )
          .fill({ color: this.selectedColor, alpha: 0.3 });

        selectionBg.name = "selection";
        this.container.addChildAt(selectionBg, 1); // Add after background
      } else {
        text.style.fill = this.textColor;
      }
    });
  }

  private moveSelection(direction: number): void {
    const newIndex = this.selectedIndex + direction;

    if (newIndex >= 0 && newIndex < this.responses.length) {
      this.selectedIndex = newIndex;
      this.hoveredIndex = newIndex; // Update hover to match selection
      this.updateSelection();
      console.log(`Selected dialogue option ${this.selectedIndex + 1}`);
    }
  }

  private selectResponseByIndex(index: number): void {
    if (index >= 0 && index < this.responses.length) {
      this.selectedIndex = index;
      this.hoveredIndex = index; // Update hover to match selection
      this.updateSelection();
      this.selectCurrentResponse();
    }
  }

  private selectCurrentResponse(): void {
    if (this.selectedIndex >= 0 && this.selectedIndex < this.responses.length) {
      const selectedResponse = this.responses[this.selectedIndex];
      console.log(`Selected response: "${selectedResponse.text}"`);

      if (this.onResponseSelected) {
        this.onResponseSelected(selectedResponse.id);
      }
    }
  }
}
