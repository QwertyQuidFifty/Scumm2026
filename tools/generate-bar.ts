/**
 * Writes public/assets/bar.png from the bar generator.
 * Run with: npm run gen:bar
 */
import { writeFileSync } from "node:fs";
import { BAR_H, BAR_W, renderBar } from "./bar/barArt.ts";
import { encodePng } from "./png.ts";

const png = encodePng(BAR_W, BAR_H, renderBar());
writeFileSync("public/assets/bar.png", png);
console.log(
  `Wrote public/assets/bar.png (${BAR_W}x${BAR_H}, ${png.length} bytes)`,
);
