// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import { vi } from "vitest";
import { BoardProps } from "boardgame.io/dist/types/packages/react";
import { AppNavigationContextProvider } from "./AppNavigationContext";
import { GameSurface } from "./GameSurface";
import { TriangleGameState } from "../models/Game";

const createMockProps = (
  gameover: BoardProps<TriangleGameState>["ctx"]["gameover"],
): BoardProps<TriangleGameState> =>
  ({
    G: {
      capturedCells: { "t-1-1": 0, "t-1-2": 1 },
      tries: 0,
      stagedCells: [],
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
      activePlayers: null as any,
      gameover,
    },
    moves: {
      rollDice: () => {},
      pickCell: () => {},
      revertPickCells: () => {},
      captureCells: () => {},
    },
  }) as unknown as BoardProps<TriangleGameState>;

describe("GameSurface", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  it("renders winner game-over card when ctx.gameover has a winner", () => {
    const onReturnHome = vi.fn();
    const onPlayAgain = vi.fn();

    act(() => {
      render(
        <AppNavigationContextProvider
          onReturnHome={onReturnHome}
          onPlayAgain={onPlayAgain}
        >
          <GameSurface {...createMockProps({ winner: "1" })} />
        </AppNavigationContextProvider>,
        container,
      );
    });

    const card = container.querySelector(".gameover-card");
    expect(card).not.toBeNull();
    expect(card?.textContent).toContain("THE GAME IS OVER!");
    expect(card?.textContent).toContain("🟦");
  });

  it("renders draw game-over card when ctx.gameover is a draw", () => {
    const onReturnHome = vi.fn();
    const onPlayAgain = vi.fn();

    act(() => {
      render(
        <AppNavigationContextProvider
          onReturnHome={onReturnHome}
          onPlayAgain={onPlayAgain}
        >
          <GameSurface {...createMockProps({ draw: true })} />
        </AppNavigationContextProvider>,
        container,
      );
    });

    const card = container.querySelector(".gameover-card");
    expect(card).not.toBeNull();
    expect(card?.textContent).toContain("THE GAME IS OVER!");
    expect(card?.textContent).toContain("Draw!");
  });

  it("calls onPlayAgain and onReturnHome when game-over action buttons are clicked", () => {
    const onReturnHome = vi.fn();
    const onPlayAgain = vi.fn();

    act(() => {
      render(
        <AppNavigationContextProvider
          onReturnHome={onReturnHome}
          onPlayAgain={onPlayAgain}
        >
          <GameSurface {...createMockProps({ winner: "0" })} />
        </AppNavigationContextProvider>,
        container,
      );
    });

    const buttons = Array.from(
      container.querySelectorAll(".gameover-actions button"),
    ) as HTMLButtonElement[];
    const playAgainButton = buttons.find((btn) =>
      btn.textContent?.includes("Play Again"),
    );
    const backToHomeButton = buttons.find((btn) =>
      btn.textContent?.includes("Back to Home"),
    );

    expect(playAgainButton).toBeDefined();
    expect(backToHomeButton).toBeDefined();

    act(() => {
      playAgainButton?.click();
      backToHomeButton?.click();
    });

    expect(onPlayAgain).toHaveBeenCalledTimes(1);
    expect(onReturnHome).toHaveBeenCalledTimes(1);
  });
});
