// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import { BoardProps } from "boardgame.io/dist/types/packages/react";
import { GameContextProvider } from "./GameContext";
import { GameBoard } from "./GameBoard";
import { TriangleGameState } from "../models/Game";

const createMockProps = (
  boardRows: number,
  boardCols: number,
): BoardProps<TriangleGameState> =>
  ({
    G: {
      capturedCells: {},
      tries: 0,
      stagedCells: [],
      fillableGroup: [],
      boardRows,
      boardCols,
    },
    ctx: {
      currentPlayer: "0",
      numPlayers: 2,
      turn: 1,
      playOrder: ["0", "1"],
      playOrderPos: 0,
      phase: "",
      activePlayers: { "0": "roll" },
    },
    moves: {
      rollDice: () => {},
      pickCell: () => {},
      revertPickCells: () => {},
      captureCells: () => {},
    },
  }) as unknown as BoardProps<TriangleGameState>;

describe("GameBoard", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  it("renders playable cells and viewBox, and updates when board dimensions change", () => {
    act(() => {
      render(
        <GameContextProvider {...createMockProps(14, 37)}>
          <GameBoard />
        </GameContextProvider>,
        container,
      );
    });

    const svg = container.querySelector("#svgBox");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("viewBox")).toBe("30 -60 954 583");
    expect(container.querySelectorAll("use")).toHaveLength(420);

    act(() => {
      render(
        <GameContextProvider {...createMockProps(20, 19)}>
          <GameBoard />
        </GameContextProvider>,
        container,
      );
    });

    const updatedSvg = container.querySelector("#svgBox");
    expect(updatedSvg).not.toBeNull();
    expect(updatedSvg?.getAttribute("viewBox")).toBe("30 -60 504 835");
    expect(container.querySelectorAll("use")).toHaveLength(306);
  });
});
