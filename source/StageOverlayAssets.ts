import { SCRAPYARD_OVERLAYS } from "./stages/scrapyardStage";
import {
  buildCrypticDoorway,
  CRYPTIC_DOOR_OVERLAY_ID,
} from "./overlays/crypticDoorway";

/** The open cryptic door shown during the opening sequence. */
export { CRYPTIC_DOOR_OVERLAY_ID };
import { Graphics, RenderTexture, Renderer } from "pixi.js";
import { Position } from "./types";
import { buildOpenDoorway, type PixelArtImage } from "./overlays/openDoorway";
import { buildClosedShopDoor } from "./overlays/closedDoor";
import {
  BOWL_FOOT,
  COURIER_OVERLAYS,
  CRATE,
  CRATE_PIXEL,
  CRATE_ID,
  DRYER_SOCKET_ID,
  SAMPLE_BOWL_ID,
  SOCKET_AT,
} from "./scenes/courier";
import {
  buildBowlArt,
  buildCrateArt,
  buildSocketArt,
} from "./sprites/courierArt";

export type OverlayZIndexType = "foreground" | "inline" | "background";

/**
 * Floor patch under the shop stool's four legs (game coordinates, a
 * perspective quad: back-left, back-right, front-right, front-left). It is
 * an obstacle the player walks around, and the stool's depth line runs
 * through its middle so the player is drawn behind the stool when above it
 * and in front when below it.
 *
 * The front edge sits 12px below the front feet (y 685 / 674): character
 * sprites have blank rows under their soles, so at the shop's scale a
 * character's visible feet are ~11px above their position. The extra depth
 * keeps the route in front of the stool clearly below its front legs.
 */
export const STOOL_FOOTPRINT: Position[] = [
  { x: 550, y: 662 },
  { x: 620, y: 654 },
  { x: 655, y: 686 },
  { x: 580, y: 697 },
];
const STOOL_DEPTH_Y = Math.round(
  STOOL_FOOTPRINT.reduce((sum, p) => sum + p.y, 0) / STOOL_FOOTPRINT.length,
);

export interface OverlayAssetDefinition {
  id: string;
  objectId: string;
  stageName: string;
  assetKey: string;
  position: Position;
  width: number;
  height: number;
  zIndexType: OverlayZIndexType; // New: foreground, inline, or background
  // For door overlays: whether this shows the door open or closed
  depicts?: "open" | "closed";
  // For inline overlays: the y used for depth sorting (defaults to position.y,
  // the image's bottom edge). Set it to where the prop touches the floor.
  depthY?: number;
  visible: boolean;
  /** Only on the stage once this story flag is set. */
  requiresFlag?: string;
  /** Gone from the stage once this story flag is set. */
  goneWithFlag?: string;
  triggerAction?: string;
  // Asset type - polygon data, PNG file reference, or generated pixel art
  assetType: "polygon" | "png" | "pixelart";
  // For polygon assets
  polygon?: Position[];
  fillColor?: number;
  innerFillColor?: number; // For gradient effect
  // For PNG assets
  pngPath?: string;
  // For pixel-art assets
  pixelArt?: PixelArtImage;
  // Stretch the texture to width x height (pixel art is drawn one texel
  // per art pixel and scaled up crisply)
  fitToSize?: boolean;
}

export class StageOverlayAssets {
  /**
   * Generate a texture from polygon data
   */
  static createPolygonTexture(
    renderer: Renderer,
    polygon: Position[],
    fillColor: number = 0x0f0f0f,
    innerFillColor?: number,
  ): RenderTexture {
    const graphics = new Graphics();

    // Base dark fill
    graphics.poly(polygon).fill(fillColor);

    // Add inner lighting effect if specified
    if (innerFillColor !== undefined) {
      const innerPolygon = polygon.map((point) => ({
        x: point.x + (point.x > 0 ? -8 : 8), // Shrink inward by 8 pixels
        y: point.y + (point.y > 0 ? -8 : 8), // Shrink inward by 8 pixels
      }));
      graphics.poly(innerPolygon).fill(innerFillColor);
    }

    // Get bounding box for render texture
    const bounds = graphics.bounds;
    const width = Math.ceil(bounds.width);
    const height = Math.ceil(bounds.height);

    // Create render texture
    const renderTexture = RenderTexture.create({
      width: width,
      height: height,
    });

    // Adjust graphics position to account for negative coordinates
    graphics.x = -bounds.x;
    graphics.y = -bounds.y;

    // Render to texture
    renderer.render(graphics, { renderTexture });

    // Cleanup
    graphics.destroy();

    return renderTexture;
  }

  /**
   * Generate a texture from pixel-art rows, one texel per art pixel (with
   * per-colour alpha). The overlay stretches it to the art's game size with
   * nearest-neighbour sampling, so the pixels stay crisp, square or not.
   */
  static createPixelArtTexture(
    renderer: Renderer,
    art: PixelArtImage,
  ): RenderTexture {
    const graphics = new Graphics();
    art.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const entry = art.palette[row[x]];
        if (!entry) continue; // '.' and unknown keys are transparent
        graphics
          .rect(x, y, 1, 1)
          .fill({ color: entry.color, alpha: entry.alpha });
      }
    });

    const renderTexture = RenderTexture.create({
      width: art.rows[0].length,
      height: art.rows.length,
      resolution: 1,
    });
    renderTexture.source.scaleMode = "nearest";
    renderer.render(graphics, { renderTexture });
    graphics.destroy();
    return renderTexture;
  }

  /** An overlay's game-space size for its pixel art. */
  private static pixelArtSize(art: PixelArtImage): {
    width: number;
    height: number;
  } {
    return {
      width: art.rows[0].length * art.pixelSize,
      height: art.rows.length * (art.pixelHeight ?? art.pixelSize),
    };
  }

  /**
   * Get all overlay asset definitions for a specific stage
   */
  static getStageOverlayAssets(stageId: string): OverlayAssetDefinition[] {
    return this.getAllOverlayAssets().filter(
      (asset) => asset.stageName === stageId,
    );
  }

  /**
   * Get all overlay asset definitions
   */
  /** The lit, open doorway shown when the building entrance is opened. */
  private static openDoorwayOverlay(): OverlayAssetDefinition {
    const art = buildOpenDoorway();
    const { width, height } = this.pixelArtSize(art);
    return {
      id: "building-entrance-open-door",
      objectId: "building-entrance",
      stageName: "cyberpunk-street",
      assetKey: "building_entrance_open",
      // Overlays are anchored bottom-left
      position: { x: art.x, y: art.y + height },
      width,
      height,
      zIndexType: "background", // Behind characters and NPCs
      visible: false, // Initially hidden
      triggerAction: "open",
      assetType: "pixelart",
      pixelArt: art,
      fitToSize: true,
    };
  }

  /**
   * The cryptic door on the street, drawn open. Only the opening sequence
   * shows it (the player comes out, it shuts behind them); it has no
   * trigger action, so the player can't open it themselves.
   */
  private static crypticDoorwayOverlay(): OverlayAssetDefinition {
    const art = buildCrypticDoorway();
    const { width, height } = this.pixelArtSize(art);
    return {
      id: CRYPTIC_DOOR_OVERLAY_ID,
      objectId: "cryptic-door",
      stageName: "cyberpunk-street",
      assetKey: "cryptic_door_open",
      // Overlays are anchored bottom-left
      position: { x: art.x, y: art.y + height },
      width,
      height,
      zIndexType: "background", // Behind the player stepping out of it
      visible: false,
      depicts: "open",
      assetType: "pixelart",
      pixelArt: art,
      fitToSize: true,
    };
  }

  /** The shop's exit door drawn closed over the painted open doorway. */
  private static closedShopDoorOverlay(): OverlayAssetDefinition {
    const art = buildClosedShopDoor();
    const { width, height } = this.pixelArtSize(art);
    return {
      id: "shop-exit-door-closed",
      objectId: "exit-door",
      stageName: "test-indoor",
      assetKey: "shop_exit_door_closed",
      // Overlays are anchored bottom-left
      position: { x: art.x, y: art.y + height },
      width,
      height,
      zIndexType: "background", // Behind characters
      visible: true, // The door starts closed
      triggerAction: "open",
      depicts: "closed",
      assetType: "pixelart",
      pixelArt: art,
      fitToSize: true,
    };
  }

  /** A pixel-art prop, drawn where its art says. */
  private static prop(
    id: string,
    objectId: string,
    stageName: string,
    art: PixelArtImage,
    visible: boolean,
    zIndexType: OverlayZIndexType,
    depthY?: number,
  ): OverlayAssetDefinition {
    const { width, height } = this.pixelArtSize(art);
    return {
      id,
      objectId,
      stageName,
      assetKey: id,
      position: { x: art.x, y: art.y + height }, // anchored bottom-left
      width,
      height,
      zIndexType,
      depthY,
      visible,
      assetType: "pixelart",
      pixelArt: art,
      fitToSize: true,
    };
  }

  /** The courier puzzle's props (scenes/courier.ts shows the right ones). */
  private static courierOverlays(): OverlayAssetDefinition[] {
    const O = COURIER_OVERLAYS;
    const street = "cyberpunk-street";
    return [
      this.prop(
        O.crateShut,
        CRATE_ID,
        street,
        buildCrateArt(false, CRATE, CRATE_PIXEL),
        true,
        "inline",
        CRATE.y,
      ),
      this.prop(
        O.crateOpen,
        CRATE_ID,
        street,
        buildCrateArt(true, CRATE, CRATE_PIXEL),
        false,
        "inline",
        CRATE.y,
      ),
      this.prop(
        O.socket,
        DRYER_SOCKET_ID,
        "bar",
        buildSocketArt(false, SOCKET_AT),
        true,
        "background",
      ),
      this.prop(
        O.plugged,
        DRYER_SOCKET_ID,
        "bar",
        buildSocketArt(true, SOCKET_AT),
        false,
        "background",
      ),
      this.prop(
        "sample-bowl",
        SAMPLE_BOWL_ID,
        "test-indoor",
        buildBowlArt(BOWL_FOOT),
        true,
        "background",
      ),
    ];
  }

  static getAllOverlayAssets(): OverlayAssetDefinition[] {
    return [
      ...this.courierOverlays(),
      // Building entrance open door for cyberpunk-street stage
      this.openDoorwayOverlay(),

      // Cryptic door, open (only during the opening sequence)
      this.crypticDoorwayOverlay(),

      // Shop exit door, closed (the background paints it open)
      this.closedShopDoorOverlay(),

      // The Haven gate's foreground: fence, barriers and rubble along the
      // bottom, in front of everyone (tools/havenGate/foreground.py)
      {
        id: "haven-gate-foreground",
        objectId: "haven-gate-foreground",
        stageName: "haven-gate",
        assetKey: "haven_gate_foreground",
        position: { x: 0, y: 40 + 768 }, // anchored bottom-left
        width: 2252,
        height: 768,
        zIndexType: "foreground",
        visible: true,
        assetType: "png",
        pngPath: "./assets/haven-gate-foreground.png",
      },

      // The scrapyard's siege props and what's left after it
      ...SCRAPYARD_OVERLAYS,

      // Small stool in mechstore
      {
        id: "mechstore-stool",
        objectId: "stool-small", // Create a matching interactive object
        stageName: "test-indoor", // This is the mechstore stage
        assetKey: "stool_small",
        position: { x: 500, y: 700 }, // Within walkable area (336-899, 613-772) - TEST: moved up for depth testing
        width: 64, // Estimated width for small stool
        height: 64, // Estimated height for small stool
        zIndexType: "inline", // Y-position based depth like NPCs
        depthY: STOOL_DEPTH_Y, // where its legs meet the floor, not the image edge
        visible: true, // Visible by default (it's a static object)
        assetType: "png",
        pngPath: "./assets/stool-small.png",
      },
    ];
  }
}
