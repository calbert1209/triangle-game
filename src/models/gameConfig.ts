import { DIMENSIONS, MOBILE_DIMENSIONS } from "./constants";

export type BoardPreset = "standard" | "compact";

export interface GameConfig {
  numPlayers: 2 | 3;
  boardPreset: BoardPreset;
}

export const MOBILE_BREAKPOINT_PX = 768;

/**
 * Resolves the initial game configuration from URL query parameters and viewport width.
 * Explicit `?mobile=true` or `?mobile=false` overrides the viewport-based default.
 */
export function getInitialGameConfig(
  search: string,
  viewportWidth: number
): GameConfig {
  const params = new URLSearchParams(search);
  const numPlayers: 2 | 3 = params.get("players") === "3" ? 3 : 2;
  const mobileParam = params.get("mobile");

  let boardPreset: BoardPreset;
  if (mobileParam === "true") {
    boardPreset = "compact";
  } else if (mobileParam === "false") {
    boardPreset = "standard";
  } else {
    boardPreset = viewportWidth <= MOBILE_BREAKPOINT_PX ? "compact" : "standard";
  }

  return { numPlayers, boardPreset };
}

/**
 * Returns `[rows, cols]` board dimensions (including sentinel border cells) for a preset.
 */
export function getBoardDimensions(preset: BoardPreset): [number, number] {
  const [rows, cols] = preset === "compact" ? MOBILE_DIMENSIONS : DIMENSIONS;
  return [rows, cols];
}
