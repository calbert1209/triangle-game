// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import { vi } from "vitest";
import { BoardProps } from "boardgame.io/dist/types/packages/react";
import { TriangleGameState } from "../models/Game";
import { AppNavigationContextProvider } from "./AppNavigationContext";
import { GameContextProvider } from "./GameContext";
import { GameHeader } from "./Header";

const createMockProps = ({
  capturedCells = {},
  stagedCells = [],
  gameover,
  activePlayers = { "0": "roll" },
}: {
  capturedCells?: TriangleGameState["capturedCells"];
  stagedCells?: TriangleGameState["stagedCells"];
  gameover?: { winner: string };
  activePlayers?: Record<string, string> | null;
} = {}): BoardProps<TriangleGameState> =>
  ({
    G: {
      capturedCells,
      tries: stagedCells.length > 0 ? 2 : 0,
      stagedCells,
      fillableGroup: [],
      boardRows: 14,
      boardCols: 37,
    },
    ctx: {
      currentPlayer: "0",
      numPlayers: 2,
      turn: 1,
      playOrder: ["0", "1"],
      playOrderPos: 0,
      phase: "",
      activePlayers,
      gameover,
    },
    moves: {
      rollDice: () => {},
      pickCell: () => {},
      revertPickCells: () => {},
      captureCells: () => {},
    },
  }) as unknown as BoardProps<TriangleGameState>;

describe("GameHeader", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  const renderHeader = (
    props: BoardProps<TriangleGameState>,
    onReturnHome = vi.fn(),
    onPlayAgain = vi.fn(),
  ) => {
    act(() => {
      render(
        <AppNavigationContextProvider
          onReturnHome={onReturnHome}
          onPlayAgain={onPlayAgain}
        >
          <GameContextProvider {...props}>
            <GameHeader />
          </GameContextProvider>
        </AppNavigationContextProvider>,
        container,
      );
    });
    return { onReturnHome, onPlayAgain };
  };

  it("calls onReturnHome immediately without confirmation on an untouched board", () => {
    const { onReturnHome } = renderHeader(createMockProps());

    const homeBtn = container.querySelector<HTMLButtonElement>("#homeBtn");
    expect(homeBtn).not.toBeNull();
    expect(homeBtn!.classList.contains("downward")).toBe(true);

    act(() => {
      homeBtn!.click();
    });

    expect(onReturnHome).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".confirm-leave")).toBeNull();
  });

  it("prompts for confirmation when cells are staged or captured, supports cancel and leave", () => {
    const { onReturnHome } = renderHeader(
      createMockProps({
        stagedCells: ["t-1-1"],
      }),
    );

    const homeBtn = container.querySelector<HTMLButtonElement>("#homeBtn");
    expect(homeBtn).not.toBeNull();
    expect(homeBtn!.classList.contains("downward")).toBe(true);

    act(() => {
      homeBtn!.click();
    });

    expect(onReturnHome).not.toHaveBeenCalled();
    expect(container.querySelector(".confirm-leave")).not.toBeNull();

    const cancelBtn =
      container.querySelector<HTMLButtonElement>(".confirm-cancel-btn");
    expect(cancelBtn).not.toBeNull();

    act(() => {
      cancelBtn!.click();
    });

    expect(container.querySelector(".confirm-leave")).toBeNull();
    expect(onReturnHome).not.toHaveBeenCalled();

    act(() => {
      homeBtn!.click();
    });

    expect(container.querySelector(".confirm-leave")).not.toBeNull();

    const leaveBtn =
      container.querySelector<HTMLButtonElement>(".confirm-leave-btn");
    expect(leaveBtn).not.toBeNull();

    act(() => {
      leaveBtn!.click();
    });

    expect(onReturnHome).toHaveBeenCalledTimes(1);
  });

  it("prompts for confirmation when cells are captured", () => {
    const { onReturnHome } = renderHeader(
      createMockProps({
        capturedCells: { "t-1-1": 0 },
      }),
    );

    const homeBtn = container.querySelector<HTMLButtonElement>("#homeBtn");
    act(() => {
      homeBtn!.click();
    });

    expect(onReturnHome).not.toHaveBeenCalled();
    expect(container.querySelector(".confirm-leave")).not.toBeNull();
  });

  it("calls onReturnHome immediately on game over even with captured cells and null activePlayers", () => {
    const { onReturnHome } = renderHeader(
      createMockProps({
        capturedCells: { "t-1-1": 0, "t-1-2": 1 },
        gameover: { winner: "0" },
        activePlayers: null as any,
      }),
    );

    const homeBtn = container.querySelector<HTMLButtonElement>("#homeBtn");
    expect(homeBtn).not.toBeNull();
    expect(homeBtn!.classList.contains("downward")).toBe(true);

    act(() => {
      homeBtn!.click();
    });

    expect(onReturnHome).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".confirm-leave")).toBeNull();
  });
});
