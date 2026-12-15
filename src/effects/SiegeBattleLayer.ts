import { Container, Graphics } from "pixi.js";
import { bayerThreshold } from "../sprites/dither";
import { hash } from "./mapLights";
import {
  battleAt,
  planBattle,
  type BattleLayout,
  type BattleMoment,
  type BattlePlan,
  type Point,
} from "./siegeBattle";

/** Redrawn this often: choppy on purpose, like the sprites' own frames. */
const FRAME_MS = 66;

const COLORS = {
  troops: { core: 0xe8ffff, glow: 0x35d6e6 },
  yard: { core: 0xfff0b0, glow: 0xff7a2a },
  mortar: { core: 0xffffff, glow: 0xffb040 },
};
/** A fireball's colours, hottest first, then its smoke. */
const FIRE = [0xfff6d0, 0xffd050, 0xff8a28, 0xc8401c];
const SMOKE = [0x4a3a44, 0x342a36];
const TYRE = 0x1c1a22;
const TYRE_EDGE = 0x6a6472;

/**
 * Draws the scrapyard siege's battle in whole art pixels, in two parts:
 * what's out over the yard goes behind the overpass, so the mast and the
 * tent hide it, and what's this side of the parapet goes in front. What
 * happens when is in siegeBattle.
 */
export class SiegeBattleLayer {
  /** Behind the overpass. */
  readonly far = new Container();
  /** In front of it, behind the people. */
  readonly near = new Container();
  private readonly farG = new Graphics();
  private readonly nearG = new Graphics();
  /** Where the yard disappears behind the parapet, in art pixels. */
  private readonly edge: number;
  private readonly plan: BattlePlan;
  private readonly pixel: number;
  private frame = -1;
  private drift = 0;

  /** @param pixel game units per art pixel */
  constructor(layout: BattleLayout, pixel: number) {
    this.plan = planBattle(layout);
    this.pixel = pixel;
    this.edge = Math.round(layout.edgeY / pixel);
    this.far.addChild(this.farG);
    this.near.addChild(this.nearG);
    for (const c of [this.far, this.near]) {
      c.eventMode = "none";
      c.scale.set(pixel);
    }
  }

  /** @param drift how far the yard has slipped against the overpass */
  update(timeMs: number, drift: number): void {
    const frame = Math.floor(timeMs / FRAME_MS);
    if (frame === this.frame && drift === this.drift) return;
    this.frame = frame;
    this.drift = drift;
    this.farG.clear();
    this.nearG.clear();
    this.draw(battleAt(this.plan, frame * FRAME_MS, drift));
  }

  destroy(): void {
    this.far.destroy({ children: true });
    this.near.destroy({ children: true });
  }

  /** @param behind out of sight below the parapet's top, not in front */
  private dot(
    x: number,
    y: number,
    color: number,
    w = 1,
    h = 1,
    behind = false,
  ): void {
    const py = Math.round(y);
    const g = behind || py < this.edge ? this.farG : this.nearG;
    g.rect(Math.round(x), py, w, h).fill(color);
  }

  private art(p: Point): Point {
    return { x: p.x / this.pixel, y: p.y / this.pixel };
  }

  private draw(now: BattleMoment): void {
    for (const b of now.blasts) this.blast(this.art(b.at), b);

    for (const b of now.bolts) {
      const { core, glow } = COLORS[b.side];
      const from = this.art(b.from);
      const to = this.art(b.to);
      // Smaller and shorter the further off it is.
      const far = b.side === "troops" ? b.k : 1 - b.k;
      const length = 13 - 7 * far;
      const size = far < 0.5 ? 2 : 1;
      const span = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const ux = (to.x - from.x) / span;
      const uy = (to.y - from.y) / span;
      for (let i = 0; i < length; i++) {
        const along = b.k * span - i;
        if (along < 0) break;
        const x = from.x + ux * along;
        const y = from.y + uy * along;
        this.dot(x, y, i < length / 2 ? core : glow, size, size);
      }
    }

    for (const f of now.flashes) {
      const { core, glow } = COLORS[f.side];
      const { x, y } = this.art(f.at);
      const r = f.side === "mortar" ? 3 : f.side === "troops" ? 2 : 1;
      this.dot(x - r, y, glow, r * 2 + 1, 1);
      this.dot(x, y - r, glow, 1, r * 2 + 1);
      this.dot(x - r + 1, y - r + 1, core, r * 2 - 1, r * 2 - 1);
    }

    for (const s of now.sparks) {
      const { core, glow } = COLORS[s.side];
      const { x, y } = this.art(s.at);
      const r = 1 + Math.round(s.k * 3);
      if (s.k < 0.4) this.dot(x, y, core);
      this.dot(x - r, y - r + 1, glow);
      this.dot(x + r, y - r, glow);
      this.dot(x + 1, y - r - 1, glow);
    }

    for (const s of now.shells) {
      const { x, y } = this.art(s.at);
      this.dot(x - 1, y - 1, COLORS.mortar.glow, 3, 3);
      this.dot(x, y, COLORS.mortar.core);
    }

    for (const t of now.tyres) {
      const { x, y } = this.art(t.at);
      // Tumbling: round, then edge on.
      if (t.turn % 3 === 2) {
        this.dot(x, y - 2, TYRE_EDGE, 2, 1, true);
        this.dot(x, y - 1, TYRE, 2, 4, true);
      } else {
        this.dot(x - 1, y - 2, TYRE_EDGE, 3, 1, true);
        this.dot(x - 2, y - 1, TYRE, 1, 3, true);
        this.dot(x + 2, y - 1, TYRE, 1, 3, true);
        this.dot(x - 1, y + 2, TYRE, 3, 1, true);
      }
    }
  }

  /** A fireball that burns out into a rising puff of smoke. */
  private blast(
    { x, y }: Point,
    b: { k: number; size: number; seed: number; rising?: boolean },
  ): void {
    const fire = b.k / 0.28; // 0..1 while it burns
    const burning = fire < 1;
    const r = burning
      ? b.size * (0.45 + 0.55 * Math.sqrt(fire))
      : b.size * (1 + (b.k - 0.28) * 0.5);
    // From behind the parapet it climbs into view as it burns, round, with
    // bits thrown up ahead of it.
    const climb = b.rising ? b.size * (1.5 * Math.min(1, fire) - 0.8) : 0;
    const rise = climb + (burning ? 0 : (b.k - 0.28) * b.size * 3);
    const thin = burning ? 1 : 1 - (b.k - 0.28) / 0.72;
    const cx = Math.round(x);
    const cy = Math.round(y - rise);
    // The billows reach out past the radius.
    const reach = Math.ceil(r * 1.35);
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        // Billows and a ragged edge, the same from frame to frame. While
        // it burns it sits on the ground: a dome, flat underneath.
        const angle = Math.atan2(dy, dx);
        const billow =
          Math.sin(angle * 5 + b.seed) * 0.14 +
          Math.sin(angle * 3 - b.seed * 2) * 0.12;
        const rag = hash(b.seed + dx * 31, dy) * 0.2;
        const tall = burning && !b.rising && dy > 0 ? 2.4 : 1.1;
        const d = Math.hypot(dx, dy * tall) / r + rag + billow;
        if (d > 1.05 || cy + dy >= this.edge) continue;
        const dither = bayerThreshold(cx + dx, cy + dy);
        if (burning) {
          const heat = d * 2.4 + fire * 1.5 + dither - 0.5;
          const i = Math.max(0, Math.min(FIRE.length - 1, Math.floor(heat)));
          this.dot(cx + dx, cy + dy, FIRE[i]);
        } else if (dither < thin * (1.15 - d * 0.5)) {
          this.dot(cx + dx, cy + dy, SMOKE[dy + dx < 0 ? 0 : 1]);
        }
      }
    }
    if (!b.rising || b.k > 0.4) return;
    const up = b.k / 0.4;
    for (let i = 0; i < 7; i++) {
      const side = (hash(b.seed, i) - 0.5) * b.size * 4;
      const high = b.size * (1.6 + hash(i, b.seed) * 1.6);
      const py = y - high * 4 * up * (1 - up);
      if (py >= this.edge) continue;
      this.dot(x + side * up, py, i % 2 ? FIRE[2] : TYRE, 1, 1, true);
    }
  }
}
