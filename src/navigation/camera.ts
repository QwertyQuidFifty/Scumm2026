/**
 * A horizontal camera for stages wider than the screen, as in LucasArts
 * games (think of the SCUMM Bar): the room pans sideways as the player
 * walks.
 *
 * While the player walks within the middle band of the screen the view
 * holds still. When they cross out of it, the camera pans *ahead* in that
 * direction: it sets a new view with the player near the edge they came
 * from (the lead position), so the room they are walking into opens up,
 * and glides there, quick at first and settling gently. In a room two
 * screens wide that is usually a pan all the way to the far end. It never
 * shows past either end of the room.
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface CameraOptions {
  /** Width of the visible game area. */
  viewWidth: number;
  /**
   * Half-width of the middle band, as a fraction of the view: leaving
   * viewWidth * (0.5 ± deadZone) of the screen starts a pan.
   */
  deadZone?: number;
  /**
   * Where the player ends up after a pan, as a fraction of the view from
   * the edge they are walking away from (0.25 = a quarter in).
   */
  lead?: number;
  /**
   * A pan that would stop within this fraction of a screen of the room's
   * end goes all the way, rather than leaving a sliver unseen.
   */
  endSnap?: number;
  /** How quickly a pan closes the gap (per second; higher is snappier). */
  followRate?: number;
  /** Fastest pan, in pixels per second. */
  maxSpeed?: number;
}
/**
 * Where on the screen a stage's pans start, overriding the middle band, as
 * fractions of the view from its left edge: walking right past `right`
 * pans right, walking left past `left` pans left. Either may be left out
 * to keep the usual edge.
 */
export interface PanEdges {
  left?: number;
  right?: number;
}

/** Furthest the camera can scroll right on a stage of this width. */
export function maxScroll(stageWidth: number, viewWidth: number): number {
  return Math.max(0, stageWidth - viewWidth);
}

export function clampScroll(
  x: number,
  stageWidth: number,
  viewWidth: number,
): number {
  return Math.min(Math.max(x, 0), maxScroll(stageWidth, viewWidth));
}

/** The scroll that puts a point in the middle of the view (clamped). */
export function centredOn(
  targetX: number,
  stageWidth: number,
  viewWidth: number,
): number {
  return clampScroll(targetX - viewWidth / 2, stageWidth, viewWidth);
}

export class Camera {
  /** World x shown at the left edge of the view. */
  x = 0;
  /** Where the camera is panning to. */
  private target = 0;
  /** The player's x at the last update (to know which way they walk). */
  private lastTargetX?: number;
  private stageWidth: number;
  private readonly viewWidth: number;
  private readonly deadZone: number;
  private readonly lead: number;
  private readonly endSnap: number;
  private readonly followRate: number;
  private readonly maxSpeed: number;
  /** The current stage's own pan edges, if it has any. */
  private edges: PanEdges = {};

  constructor(options: CameraOptions, stageWidth = options.viewWidth) {
    this.viewWidth = options.viewWidth;
    this.deadZone = options.deadZone ?? 0.15;
    this.lead = options.lead ?? 0.25;
    this.endSnap = options.endSnap ?? 0.35;
    this.followRate = options.followRate ?? 3;
    this.maxSpeed = options.maxSpeed ?? 700;
    this.stageWidth = stageWidth;
  }

  /**
   * A new stage: jump straight to the target, no glide. `edges` are the
   * stage's own pan edges (none: the usual middle band).
   */
  reset(stageWidth: number, targetX: number, edges: PanEdges = {}): void {
    this.stageWidth = stageWidth;
    this.edges = edges;
    this.x = centredOn(targetX, stageWidth, this.viewWidth);
    this.target = this.x;
    this.lastTargetX = targetX;
  }

  /** Does this stage scroll at all? */
  scrolls(): boolean {
    return maxScroll(this.stageWidth, this.viewWidth) > 0;
  }

  /** Where the current pan is heading. */
  getTarget(): number {
    return this.target;
  }

  /**
   * Pan when targetX (the player) leaves the middle band of the screen,
   * dtSeconds after the last update. Returns the new scroll.
   */
  follow(targetX: number, dtSeconds: number): number {
    if (!this.scrolls()) return (this.x = this.target = 0);
    const onScreen = targetX - this.x;
    const half = this.viewWidth * this.deadZone;
    const left =
      this.edges.left !== undefined
        ? this.viewWidth * this.edges.left
        : this.viewWidth / 2 - half;
    const right =
      this.edges.right !== undefined
        ? this.viewWidth * this.edges.right
        : this.viewWidth / 2 + half;

    // Leaving the middle band while walking towards that edge: pan ahead,
    // leaving the player near the edge they are walking away from. (After
    // a pan the player stands outside the band on the other side; that
    // doesn't pan back unless they walk that way.)
    const moving = targetX - (this.lastTargetX ?? targetX);
    this.lastTargetX = targetX;
    if (onScreen > right && moving > 0) {
      this.target = clampScroll(
        targetX - this.viewWidth * this.lead,
        this.stageWidth,
        this.viewWidth,
      );
    } else if (onScreen < left && moving < 0) {
      this.target = clampScroll(
        targetX - this.viewWidth * (1 - this.lead),
        this.stageWidth,
        this.viewWidth,
      );
    }

    // Don't stop just short of either end of the room.
    const end = maxScroll(this.stageWidth, this.viewWidth);
    const snap = this.viewWidth * this.endSnap;
    if (this.target > this.x && end - this.target < snap) this.target = end;
    if (this.target < this.x && this.target < snap) this.target = 0;

    // Glide: close the same share of the gap each second (whatever the
    // frame rate), but no faster than maxSpeed.
    const dt = Math.max(0, dtSeconds);
    const gap = this.target - this.x;
    const eased = gap * (1 - Math.exp(-this.followRate * dt));
    const limit = this.maxSpeed * dt;
    this.x += Math.max(-limit, Math.min(limit, eased));
    if (Math.abs(this.target - this.x) < 0.5) this.x = this.target;
    return this.x;
  }

  /** Screen x of a world x. */
  toScreen(worldX: number): number {
    return worldX - Math.round(this.x);
  }

  /** World x of a screen x in the game area. */
  toWorld(screenX: number): number {
    return screenX + Math.round(this.x);
  }
}
