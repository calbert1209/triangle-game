import {
  getBoardDimensions,
  getInitialGameConfig,
  MOBILE_BREAKPOINT_PX,
} from "./gameConfig";

describe("getInitialGameConfig", () => {
  it("defaults to 2 players and standard board on wide viewports", () => {
    expect(getInitialGameConfig("", 1024)).toEqual({
      numPlayers: 2,
      boardPreset: "standard",
    });
  });

  it("defaults to 2 players and compact board on narrow viewports", () => {
    expect(getInitialGameConfig("", MOBILE_BREAKPOINT_PX)).toEqual({
      numPlayers: 2,
      boardPreset: "compact",
    });
    expect(getInitialGameConfig("", 375)).toEqual({
      numPlayers: 2,
      boardPreset: "compact",
    });
  });

  it("parses players query parameter with fallback to 2", () => {
    expect(getInitialGameConfig("?players=3", 1024).numPlayers).toBe(3);
    expect(getInitialGameConfig("?players=2", 1024).numPlayers).toBe(2);
    expect(getInitialGameConfig("?players=5", 1024).numPlayers).toBe(2);
  });

  it("lets explicit mobile query parameter override viewport width", () => {
    expect(getInitialGameConfig("?mobile=true", 1024)).toEqual({
      numPlayers: 2,
      boardPreset: "compact",
    });
    expect(getInitialGameConfig("?mobile=false", 375)).toEqual({
      numPlayers: 2,
      boardPreset: "standard",
    });
  });
});

describe("getBoardDimensions", () => {
  it("returns desktop dimensions for standard preset", () => {
    expect(getBoardDimensions("standard")).toEqual([14, 37]);
  });

  it("returns mobile dimensions for compact preset", () => {
    expect(getBoardDimensions("compact")).toEqual([20, 19]);
  });
});
