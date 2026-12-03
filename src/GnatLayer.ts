/**
 * Draws the gnats on the street: the swarm, the one that bites, and the one
 * asleep on the ground. See scenes/gnats.ts for the puzzle.
 */
import { Container, Graphics } from "pixi.js";
import type { DepthManager } from "./DepthManager";
import { drawPixelArt } from "./KeySprite";
import {
  BITE_EFFECT,
  BITE_MS,
  DOZE_EFFECT,
  DOZE_MS,
  LANDING,
  STING_MS,
  SWARM,
} from "./scenes/gnats";
import { buildGnatArt, GNAT_COLS, GNAT_ROWS } from "./sprites/gnatArt";
import type { Position } from "./types";

const COUNT = 11;
const ASLEEP_PIXEL = 3;

/** One gnat in the air: a speck with flickering wings and a red eye. */
function buildSpeck(): Graphics {
  return new Graphics()
    .rect(-4, -6, 3, 3)
    .fill({ color: 0xd6e6f4, alpha: 0.8 })
    .rect(1, -6, 3, 3)
    .fill({ color: 0xd6e6f4, alpha: 0.8 })
    .rect(-4, -3, 8, 4)
    .fill(0x5a6474)
    .rect(2, -3, 3, 3)
    .fill(0xff3a3a);
}

export class GnatLayer {
  private readonly swarm = new Container();
  private readonly specks: Graphics[] = [];
  private readonly biter = new Container();
  private readonly asleep = new Container();
  private readonly depth: DepthManager;
  private readonly stageId: string;
  private shown = false;
  private flight?: { effect: string; start: number; neck: Position };

  constructor(stageId: string, depth: DepthManager) {
    this.stageId = stageId;
    this.depth = depth;
    for (let i = 0; i < COUNT; i++) {
      const speck = buildSpeck();
      this.specks.push(speck);
      this.swarm.addChild(speck);
    }
    this.biter.addChild(buildSpeck());
    this.biter.scale.set(1.5);
    const body = new Graphics();
    drawPixelArt(body, buildGnatArt(ASLEEP_PIXEL));
    this.asleep.addChild(body);
    this.asleep.position.set(
      LANDING.x - (GNAT_COLS * ASLEEP_PIXEL) / 2,
      LANDING.y - GNAT_ROWS * ASLEEP_PIXEL,
    );
  }

  /** Show what belongs in this stage. */
  sync(stageId: string | undefined, gnatDown: boolean): void {
    const here = stageId === this.stageId;
    if (!here) this.flight = undefined;
    this.setShown("gnat-swarm", this.swarm, here, 640);
    this.setShown("gnat-asleep", this.asleep, here && gnatDown, LANDING.y);
    this.shown = here;
  }

  /** Play a bite: swoop to the neck, then back to the light (or down, asleep). */
  play(effect: string, neck: Position): void {
    if (effect !== BITE_EFFECT && effect !== DOZE_EFFECT) return;
    this.flight = { effect, start: performance.now(), neck };
  }

  update(now: number): void {
    if (!this.shown) return;
    this.specks.forEach((speck, i) => {
      const t = now / 1000;
      speck.x =
        SWARM.x +
        38 * Math.sin(t * (1.1 + i * 0.13) + i * 2.1) +
        7 * Math.sin(t * 7 + i);
      speck.y =
        SWARM.y +
        26 * Math.sin(t * (1.4 + i * 0.11) + i * 1.3) +
        5 * Math.cos(t * 9 + i * 2);
    });
    this.updateFlight(now);
  }

  private updateFlight(now: number): void {
    const flight = this.flight;
    const doze = flight?.effect === DOZE_EFFECT;
    const t = flight ? now - flight.start : 0;
    const done = !flight || t >= (doze ? DOZE_MS : BITE_MS);
    // Landed: lie there (the scene's end makes it official).
    if (done && doze)
      this.setShown("gnat-asleep", this.asleep, true, LANDING.y);
    if (done) this.flight = undefined;
    this.setShown("gnat-biter", this.biter, !done, 5000);
    if (!flight || done) return;

    const { neck } = flight;
    const mix = (a: Position, b: Position, k: number) => ({
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
    });
    let at: Position;
    if (t < STING_MS) at = mix(SWARM, neck, (t / STING_MS) ** 2);
    else if (t < STING_MS + 400) at = neck;
    else if (!doze) {
      const k = (t - STING_MS - 400) / (BITE_MS - STING_MS - 400);
      // It sets off home, then the light wins.
      const off = { x: neck.x + 40, y: neck.y - 110 };
      at =
        k < 0.4
          ? mix(neck, off, k / 0.4)
          : mix(off, SWARM, ((k - 0.4) / 0.6) ** 2);
    } else {
      // Round and round, and down.
      const k = (t - STING_MS - 400) / (DOZE_MS - STING_MS - 400);
      at = mix(neck, { x: LANDING.x, y: LANDING.y - 8 }, k);
      at.x += 34 * Math.sin(k * 14) * (1 - k);
      at.y += 18 * Math.cos(k * 11) * (1 - k);
    }
    this.biter.position.set(at.x, at.y);
  }

  private setShown(id: string, item: Container, on: boolean, y: number): void {
    const isOn = item.parent !== null;
    if (on && !isOn) this.depth.registerSprite(id, item, y, "object");
    else if (!on && isOn) this.depth.unregisterSprite(id);
  }
}
