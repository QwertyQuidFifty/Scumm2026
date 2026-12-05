/**
 * Cutscenes: scripted scenes that play while the player watches.
 *
 * A cutscene is a script (an async function) that awaits steps on a
 * Cutscene: wait, lines from the player, an NPC or an off-screen voice,
 * walks, turning, showing and hiding overlays. The game supplies a
 * CutsceneHost that does the actual work, so the runner itself has no
 * runtime dependencies and can be tested in Node with a fake host.
 *
 * Input is locked from the moment a cutscene starts until it ends. Skipping
 * (Esc) ends every pending wait at once and turns the remaining steps into
 * no-ops; the scene's `end` then puts the world in its final state, the
 * same whether the scene played out or was skipped.
 */
import type { Position } from "../types";

/** Which way to turn: a screen direction. */
export type Facing = "left" | "right" | "up" | "down";

/** What a cutscene needs from the game. */
export interface CutsceneHost {
  /** Lock or unlock the player's input (verbs, inventory, clicks, keys). */
  setInputLocked(locked: boolean): void;
  /** Run `fn` after `ms` milliseconds. */
  after(ms: number, fn: () => void): void;
  /** How long a line stays on screen. */
  readingTime(line: string): number;
  playerSay(line: string, ms: number): void;
  /** An NPC says a line (their mouth moves while it shows). */
  npcSay(npcId: string, line: string, ms: number): void;
  /** A line from someone not on screen, captioned at a point in the scene. */
  voiceSay(line: string, ms: number, at: Position, color: number): void;
  hideSpeech(): void;
  /** Walk the player along a path (ignoring the walkable floor). */
  walkPlayer(path: Position[]): void;
  isPlayerMoving(): boolean;
  stopPlayer(): void;
  placePlayer(position: Position): void;
  facePlayer(facing: Facing): void;
  walkNpc(npcId: string, to: Position): void;
  isNpcMoving(npcId: string): boolean;
  showOverlay(id: string): void;
  hideOverlay(id: string): void;
  /** Put an item in the player's inventory (no-op if it is already there). */
  addItem(itemId: string): void;
  /** Take an item away (no-op if it isn't there). */
  removeItem(itemId: string): void;
  /** Play something visual the scene is about (a bite, say). */
  effect(id: string): void;
  /** Record a game flag (the same flags dialogue conditions check). */
  setFlag(key: string, value: boolean | string | number): void;
}

/** How often walks are checked for having arrived. */
const POLL_MS = 30;

export class Cutscene {
  private readonly host: CutsceneHost;
  private isSkipped = false;
  private readonly pending = new Set<() => void>();

  constructor(host: CutsceneHost) {
    this.host = host;
  }

  /** Whether the scene was skipped (steps after a skip do nothing). */
  get skipped(): boolean {
    return this.isSkipped;
  }

  /** Skip the rest of the scene: end every pending wait now. */
  skip(): void {
    if (this.isSkipped) return;
    this.isSkipped = true;
    this.host.stopPlayer();
    this.host.hideSpeech();
    for (const resolve of [...this.pending]) resolve();
    this.pending.clear();
  }

  /** Pause for `ms` milliseconds (ends at once if skipped). */
  wait(ms: number): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        if (!this.pending.delete(done)) return; // already resolved
        resolve();
      };
      this.pending.add(done);
      this.host.after(ms, done);
    });
  }

  /** Wait until `still` is true (checked every few frames), or a skip. */
  private until(still: () => boolean): Promise<void> {
    return new Promise((resolve) => {
      const check = () => {
        if (this.isSkipped || still()) resolve();
        else this.host.after(POLL_MS, check);
      };
      check();
    });
  }

  /** The player says a line; resolves once it has been read. */
  say(line: string): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    const ms = this.host.readingTime(line);
    this.host.playerSay(line, ms);
    return this.wait(ms);
  }

  /** An NPC says a line; resolves once it has been read. */
  npcSay(npcId: string, line: string): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    const ms = this.host.readingTime(line);
    this.host.npcSay(npcId, line, ms);
    return this.wait(ms);
  }

  /** Someone off screen says a line, captioned at `at` in `color`. */
  voice(line: string, at: Position, color: number): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    const ms = this.host.readingTime(line);
    this.host.voiceSay(line, ms, at, color);
    return this.wait(ms);
  }

  /** The player walks the path; resolves on arrival. */
  walk(path: Position[]): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    this.host.walkPlayer(path);
    return this.until(() => !this.host.isPlayerMoving());
  }

  /** An NPC walks to a point; resolves on arrival. */
  npcWalk(npcId: string, to: Position): Promise<void> {
    if (this.isSkipped) return Promise.resolve();
    this.host.walkNpc(npcId, to);
    return this.until(() => !this.host.isNpcMoving(npcId));
  }

  /** The player turns to face a direction. */
  face(facing: Facing): void {
    if (!this.isSkipped) this.host.facePlayer(facing);
  }

  /** Put the player somewhere at once. */
  place(position: Position): void {
    if (!this.isSkipped) this.host.placePlayer(position);
  }

  show(overlayId: string): void {
    if (!this.isSkipped) this.host.showOverlay(overlayId);
  }

  hide(overlayId: string): void {
    if (!this.isSkipped) this.host.hideOverlay(overlayId);
  }

  /** The player hands an item over. */
  give(itemId: string): void {
    if (!this.isSkipped) this.host.removeItem(itemId);
  }

  /** Play something visual (see the host); doesn't wait for it. */
  effect(id: string): void {
    if (!this.isSkipped) this.host.effect(id);
  }

  /** The player is handed an item. */
  receive(itemId: string): void {
    if (!this.isSkipped) this.host.addItem(itemId);
  }

  /** Record a game flag, e.g. that something has happened. */
  setFlag(key: string, value: boolean | string | number): void {
    if (!this.isSkipped) this.host.setFlag(key, value);
  }
}

/** A scripted scene. */
export interface CutsceneScript {
  /** For the log. */
  name: string;
  /** The scene, step by step. */
  play(cut: Cutscene): Promise<void>;
  /**
   * The world as the scene leaves it, applied after it plays out or is
   * skipped (check `skipped` for what a skip has to catch up on). Runs
   * straight on the host, so it isn't affected by the skip.
   */
  end(host: CutsceneHost, skipped: boolean): void;
}

/**
 * Play a cutscene: lock input, run the script, apply its end state and
 * unlock input. `onStart` receives the running Cutscene (so the game can
 * skip it on Esc); `onEnd` runs once it is over.
 */
export async function runCutscene(
  host: CutsceneHost,
  script: CutsceneScript,
  onStart?: (cut: Cutscene) => void,
  onEnd?: () => void,
): Promise<void> {
  const cut = new Cutscene(host);
  host.setInputLocked(true);
  onStart?.(cut);
  try {
    await script.play(cut);
  } finally {
    script.end(host, cut.skipped);
    host.setInputLocked(false);
    onEnd?.();
  }
}
