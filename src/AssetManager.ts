import { Assets, Texture } from "pixi.js";

export interface AssetDefinition {
  name: string;
  url: string;
  type: "image" | "sprite" | "audio";
  /** Small pixel art drawn scaled up: keep pixels crisp (no smoothing). */
  pixelArt?: boolean;
}

export class AssetManager {
  private loadedAssets: Map<string, Texture> = new Map();
  private loadingProgress: number = 0;
  private isLoading: boolean = false;

  private assets: AssetDefinition[] = [
    {
      name: "cyberpunk",
      url: "./assets/cyberpunk.png",
      type: "image",
    },
    {
      name: "mechstore",
      url: "./assets/mechstore-copilot.png",
      type: "image",
    },
    // Jake's Bar: 512x192 pixel art, drawn 4x (2048x768).
    {
      name: "bar",
      url: "./assets/bar.png",
      type: "image",
      pixelArt: true,
    },
    // The scrapyard overpass: the generated painting at 591x192, drawn 4x
    // (2364x768), during the siege and after it, each cut into the overpass,
    // the yard below and the skyline (tools/scrapyard).
    ...[
      "scrapyard-siege-skyline",
      "scrapyard-siege-yard",
      "scrapyard-after-skyline",
      "scrapyard-after-yard",
    ].map((name) => ({
      name,
      url: `./assets/${name}.png`,
      type: "image" as const,
      pixelArt: true,
    })),
    {
      name: "scrapyard-overpass",
      url: "./assets/scrapyard-overpass.png",
      type: "image",
      pixelArt: true,
    },
    {
      name: "scrapyard-after",
      url: "./assets/scrapyard-after.png",
      type: "image",
      pixelArt: true,
    },
    // The Haven gate: 768x192 code-drawn pixel art, drawn 4x (three screens).
    {
      name: "haven-gate",
      url: "./assets/haven-gate.png",
      type: "image",
      pixelArt: true,
    },
    {
      name: "haven-gate-city",
      url: "./assets/haven-gate-city.png",
      type: "image",
      pixelArt: true,
    },
    // The overworld map: 256x192 code-drawn pixel art, drawn 4x.
    {
      name: "overworld",
      url: "./assets/overworld.png",
      type: "image",
      pixelArt: true,
    },
    // The LooV, the virtual restroom: 256x192 code-drawn pixel art, drawn 4x.
    {
      name: "vr-restroom",
      url: "./assets/vr-restroom.png",
      type: "image",
      pixelArt: true,
    },
    // The shop's stool overlay: loaded up front so entering the shop
    // doesn't wait on a download.
    {
      name: "stool_small",
      url: "./assets/stool-small.png",
      type: "image",
    },
  ];

  async loadAllAssets(): Promise<void> {
    this.isLoading = true;
    this.loadingProgress = 0;

    try {
      // Add all assets to the Assets loader first
      const assetUrls: Record<string, string> = {};
      for (const asset of this.assets) {
        assetUrls[asset.name] = asset.url;
        // Add individual assets to the loader
        Assets.add({ alias: asset.name, src: asset.url });
      }

      // Load all assets (PixiJS 8.x doesn't have the same progress API)
      const loadedTextures = await Assets.load(Object.keys(assetUrls));

      // Store loaded assets
      for (const [name, texture] of Object.entries(loadedTextures)) {
        if (texture instanceof Texture) {
          const def = this.assets.find((a) => a.name === name);
          if (def?.pixelArt) texture.source.scaleMode = "nearest";
          this.loadedAssets.set(name, texture);
        }
      }

      this.isLoading = false;
      this.loadingProgress = 100;
    } catch (error) {
      this.isLoading = false;
      console.error("Failed to load assets:", error);
      throw new Error(`Asset loading failed: ${error}`);
    }
  }

  async loadAsset(name: string, url: string): Promise<Texture> {
    try {
      // Check if already loaded
      if (this.loadedAssets.has(name)) {
        return this.loadedAssets.get(name)!;
      }

      // Load the asset
      const texture = await Assets.load(url);
      this.loadedAssets.set(name, texture);
      return texture;
    } catch (error) {
      console.error(`Failed to load asset ${name} from ${url}:`, error);
      throw new Error(`Failed to load asset ${name}: ${error}`);
    }
  }

  getAsset(name: string): Texture | undefined {
    return this.loadedAssets.get(name);
  }

  hasAsset(name: string): boolean {
    return this.loadedAssets.has(name);
  }

  getLoadingProgress(): number {
    return this.loadingProgress;
  }

  isAssetLoading(): boolean {
    return this.isLoading;
  }

  getAllLoadedAssets(): string[] {
    return Array.from(this.loadedAssets.keys());
  }

  addAssetDefinition(asset: AssetDefinition): void {
    this.assets.push(asset);
  }

  getAssetDefinitions(): AssetDefinition[] {
    return [...this.assets];
  }
}
