/**
 * Draws the gnats on the street: the swarm, the one that bites, the one
 * asleep on the ground, and Maya's drone shooting one down. See
 * scenes/gnats.ts for the puzzle.
 */
import { Container, Graphics } from "pixi.js";
import type { DepthManager } from "./DepthManager";
import { drawPixelArt } from "./KeySprite";
import {
  BITE_EFFECT,
  BITE_MS,
  DOZE_EFFECT,
  DOZE_MS,
  DRONE_EFFECT,
  DRONE_MS,
  LANDING,
  STING_MS,
  SWARM,
  ZAP_MS,
} from "./scenes/gnats";
import {
  buildDroneArt,
  buildGnatArt,
  GNAT_COLS,
  GNAT_ROWS,
} from "./sprites/gnatArt";
import type { Position } from "./types";

const COUNT = 11;
const ASLEEP_PIXEL = 3;
const DRONE_PIXEL = 3;
/** The gnat the drone shoots (it stays gone once the drone exists). */
const TARGET = 0;
/** How long the shot gnat takes to fall, and where it hits the ground. */
const FALL_MS = 700;
const GROUND_Y = LANDING.y + 4;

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
  private readonly drone = new Container();
  private readonly zap = new Graphics();
  private test?: { start: number; pocket: Position };
  /** One of the swarm has been shot down. */
  private shot = false;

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
    const droneBody = new Graphics();
    drawPixelArt(droneBody, buildDroneArt(DRONE_PIXEL));
    droneBody.position.set(-7 * DRONE_PIXEL, -6 * DRONE_PIXEL); // centred
    this.drone.addChild(droneBody, this.zap);
    this.asleep.position.set(
      LANDING.x - (GNAT_COLS * ASLEEP_PIXEL) / 2,
      LANDING.y - GNAT_ROWS * ASLEEP_PIXEL,
    );
  }

  /** Show what belongs in this stage. `shotDown`: the drone has been made. */
  sync(
    stageId: string | undefined,
    gnatDown: boolean,
    shotDown: boolean,
  ): void {
    const here = stageId === this.stageId;
    if (!here) this.flight = undefined;
    if (!here) this.test = undefined;
    // (Mid test flight the flag isn't set yet, but the gnat is already gone.)
    this.shot = shotDown || (here && this.shot);
    this.specks[TARGET].visible = !this.shot;
    this.setShown("gnat-swarm", this.swarm, here, 640);
    this.setShown("gnat-asleep", this.asleep, here && gnatDown, LANDING.y);
    this.shown = here;
  }

  /** Play a bite: swoop to the neck, then back to the light (or down, asleep). */
  play(effect: string, neck: Position): void {
    if (effect === DRONE_EFFECT) {
      this.test = { start: performance.now(), pocket: neck };
      return;
    }
    if (effect !== BITE_EFFECT && effect !== DOZE_EFFECT) return;
    this.flight = { effect, start: performance.now(), neck };
  }

  update(now: number): void {
    if (!this.shown) return;
    this.specks.forEach((speck, i) => {
      if (i === TARGET && this.shot) return; // shot down (or falling)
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
    this.updateTest(now);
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

  /**
   * The drone's test flight: up out of his pocket, over to the swarm, one
   * shot, the gnat falls, and back into the pocket.
   */
  private updateTest(now: number): void {
    const test = this.test;
    const t = test ? now - test.start : 0;
    const done = !test || t >= DRONE_MS;
    if (done) this.test = undefined;
    this.setShown("drone-test", this.drone, !done, 5000);
    if (!test || done) return;

    const { pocket } = test;
    const mix = (a: Position, b: Position, k: number) => {
      const e = Math.min(1, Math.max(0, k));
      const s = e * e * (3 - 2 * e); // ease in and out
      return { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s };
    };
    const up = { x: pocket.x + 10, y: pocket.y - 70 };
    const aim = { x: SWARM.x + 45, y: SWARM.y - 35 }; // just off the swarm
    const back = ZAP_MS + 900;
    let at: Position;
    if (t < 500) at = mix(pocket, up, t / 500);
    else if (t < ZAP_MS - 200) at = mix(up, aim, (t - 500) / (ZAP_MS - 700));
    else if (t < back) at = aim;
    else at = mix(aim, pocket, (t - back) / (DRONE_MS - back));
    at.y += 3 * Math.sin(t / 60); // hovering
    this.drone.position.set(at.x, at.y);
    // It faces where it's going: left to the swarm, right on the way back.
    this.drone.scale.x = t < back ? -1 : 1;

    // The shot: a cyan line to the target, then it falls.
    const target = this.specks[TARGET];
    this.zap.clear();
    if (t >= ZAP_MS && t < ZAP_MS + 120) {
      this.zap
        .moveTo(7 * DRONE_PIXEL, 0) // its nose (it's flipped to face left)
        .lineTo(at.x - target.x, target.y - 2 - at.y)
        .stroke({ color: 0x45e6e6, width: 2 });
    }
    if (t >= ZAP_MS && !this.shot) {
      this.shot = true;
      this.fallFrom = { x: target.x, y: target.y };
    }
    const from = this.fallFrom;
    if (from && t >= ZAP_MS) {
      const k = (t - ZAP_MS) / FALL_MS;
      target.visible = k < 1;
      target.position.set(from.x + 6 * k, from.y + (GROUND_Y - from.y) * k * k);
      target.rotation = k * 6;
    }
    if (done) this.fallFrom = undefined;
  }

  private fallFrom?: Position;

  private setShown(id: string, item: Container, on: boolean, y: number): void {
    const isOn = item.parent !== null;
    if (on && !isOn) this.depth.registerSprite(id, item, y, "object");
    else if (!on && isOn) this.depth.unregisterSprite(id);
  }
}
