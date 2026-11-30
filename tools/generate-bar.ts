/**
 * Writes the code-drawn version of the bar (the first one, before the
 * repaint) to exports/bar/bar-code-drawn-512x192.png, for reference.
 * Run with: npm run bar:code
 *
 * The game's bar.png comes from the repaint: npm run bar:dither.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { BAR_H, BAR_W, renderBar } from "./bar/barArt.ts";
import { encodePng } from "./png.ts";

const png = encodePng(BAR_W, BAR_H, renderBar());
mkdirSync("exports/bar", { recursive: true });
writeFileSync("exports/bar/bar-code-drawn-512x192.png", png);
console.log(
  `Wrote exports/bar/bar-code-drawn-512x192.png (${BAR_W}x${BAR_H}, ${png.length} bytes)`,
);
