/**
 * Draws the virtual restroom (the LooV) to public/assets/vr-restroom.png,
 * the art size (256 x 192); the game draws it 4x with crisp pixels.
 * Run with: npm run vr-restroom
 */
import { writeFileSync } from "node:fs";
import { VR_H, VR_W } from "../src/stages/vrRestroomLayout.ts";
import { renderVrRestroom } from "./vrRestroom/vrArt.ts";
import { encodePng } from "./png.ts";

const png = encodePng(VR_W, VR_H, renderVrRestroom());
writeFileSync("public/assets/vr-restroom.png", png);
console.log(
  `Wrote public/assets/vr-restroom.png (${VR_W}x${VR_H}, ${png.length} bytes)`,
);
