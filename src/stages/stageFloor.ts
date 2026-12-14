/**
 * Which floor a stage has: its usual walkable area and obstacles, or the
 * ones it switches to once a story flag is set (`floorWhen`).
 *
 * No runtime dependencies, so it can be unit-tested in Node.
 */
import type { Position } from "../types";

export interface Floor {
  walkableArea: Position[];
  obstacles: Position[][];
}

export function stageFloor(
  stage: {
    walkableArea: Position[];
    obstacles?: Position[][];
    floorWhen?: {
      flag: string;
      walkableArea: Position[];
      obstacles?: Position[][];
    };
  },
  hasFlag: (key: string) => boolean,
): Floor {
  const when = stage.floorWhen;
  if (when && hasFlag(when.flag)) {
    return { walkableArea: when.walkableArea, obstacles: when.obstacles ?? [] };
  }
  return { walkableArea: stage.walkableArea, obstacles: stage.obstacles ?? [] };
}
