// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import { vi } from "vitest";

vi.mock("boardgame.io/react", () => ({
  Client: ({ numPlayers, game, board: Board }: any) => {
    return () => {
      const G = game.setup({ ctx: { numPlayers } });
      const ctx = {
        numPlayers,
        currentPlayer: "0",
        activePlayers: { "0": "roll" },
        turn: 1,
        phase: "",
        playOrder: Array.from({ length: numPlayers }, (_, i) => String(i)),
        playOrderPos: 0,
      };
      const moves = {
        rollDice: vi.fn(),
        pickCell: vi.fn(),
        revertPickCells: vi.fn(),
        captureCells: vi.fn(),
      };
      return <Board G={G} ctx={ctx} moves={moves} />;
    };
  },
}));

import { TriangleGameApp } from "./TriangleGameApp";

describe("TriangleGameApp", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    window.history.replaceState(null, "", "/");
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  afterEach(() => {
    act(() => {
      render(null, container);
    });
    container.remove();
    window.history.replaceState(null, "", "/");
  });

  it("renders HomeScreen by default", () => {
    act(() => {
      render(<TriangleGameApp />, container);
    });

    expect(container.querySelector(".home-card")).not.toBeNull();
    expect(container.querySelector("h1")?.textContent).toBe("Hikuidori");
    expect(container.querySelector("#svgBox")).toBeNull();
  });

  it("starts a 3-player game and returns home on untouched board", () => {
    act(() => {
      render(<TriangleGameApp />, container);
    });

    const buttons = Array.from(container.querySelectorAll("button"));
    const threePlayersBtn = buttons.find((btn) =>
      btn.textContent?.includes("3 Players"),
    );
    const startBtn = container.querySelector(".start-btn") as HTMLButtonElement;

    expect(threePlayersBtn).toBeDefined();
    expect(startBtn).not.toBeNull();

    act(() => {
      threePlayersBtn!.click();
    });
    act(() => {
      startBtn.click();
    });

    expect(container.querySelector(".home-card")).toBeNull();
    expect(container.querySelector("#svgBox")).not.toBeNull();
    expect(container.querySelectorAll("#svgBox use").length).toBe(420);
    const greenCounter = container.querySelector(".greenCount");
    expect(greenCounter?.getAttribute("data-hidden")).toBe("false");

    const homeBtn = container.querySelector("#homeBtn") as HTMLButtonElement;
    expect(homeBtn).not.toBeNull();

    act(() => {
      homeBtn.click();
    });

    expect(container.querySelector(".home-card")).not.toBeNull();
    expect(container.querySelector("#svgBox")).toBeNull();
  });

  it("pre-selects options from URL query parameters without auto-starting and starts compact board", () => {
    window.history.replaceState(null, "", "/?players=3&mobile=true");

    act(() => {
      render(<TriangleGameApp />, container);
    });

    expect(container.querySelector(".home-card")).not.toBeNull();
    expect(container.querySelector("#svgBox")).toBeNull();

    const buttons = Array.from(container.querySelectorAll("button"));
    const threePlayersBtn = buttons.find((btn) =>
      btn.textContent?.includes("3 Players"),
    );
    const compactBtn = buttons.find((btn) =>
      btn.textContent?.includes("Compact (18×17)"),
    );

    expect(threePlayersBtn?.getAttribute("aria-pressed")).toBe("true");
    expect(compactBtn?.getAttribute("aria-pressed")).toBe("true");

    const startBtn = container.querySelector(".start-btn") as HTMLButtonElement;
    act(() => {
      startBtn.click();
    });

    expect(container.querySelectorAll("#svgBox use").length).toBe(306);
  });
});
