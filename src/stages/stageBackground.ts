/**
 * Which pictures a stage is drawn with: its background, and any backdrops
 * further off that pan more slowly (parallax). A stage can switch to
 * another set once a story flag is set (`backgroundWhen`).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */

export interface Backdrop {
  /** Asset name; drawn at the background's size, behind it. */
  assetKey: string;
  /** How fast it pans next to the background: 1 the same, 0 not at all. */
  speed: number;
}

export interface StagePictures {
  assetKey: string;
  /** Furthest first. */
  backdrops: Backdrop[];
}

export function stagePictures(
  stage: {
    backgroundAssetKey: string;
    backdrops?: Backdrop[];
    backgroundWhen?: {
      flag: string;
      assetKey: string;
      backdrops?: Backdrop[];
    };
  },
  hasFlag: (key: string) => boolean,
): StagePictures {
  const when = stage.backgroundWhen;
  if (when && hasFlag(when.flag)) {
    return { assetKey: when.assetKey, backdrops: when.backdrops ?? [] };
  }
  return {
    assetKey: stage.backgroundAssetKey,
    backdrops: stage.backdrops ?? [],
  };
}

/**
 * How far something at this speed has slipped, in world units, when the
 * view has panned to `scroll`. Everything lines up at the stage's left end.
 */
export function backdropDrift(scroll: number, speed: number): number {
  return Math.round(scroll * (1 - speed));
}
