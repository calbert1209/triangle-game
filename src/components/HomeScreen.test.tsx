// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import type { GameConfig } from "../models/gameConfig";
import { HomeScreen } from "./HomeScreen";

describe("HomeScreen", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  const getButtonByText = (text: string): HTMLButtonElement => {
    const button = Array.from(container.querySelectorAll("button")).find(
      (btn) =>
        btn.getAttribute("aria-label") === text ||
        btn.textContent?.includes(text),
    );
    if (!button) {
      throw new Error(`Button "${text}" not found`);
    }
    return button;
  };

  it("renders player count buttons with triangles only and no text", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    render(
      <HomeScreen
        config={config}
        onChange={vi.fn()}
        onStartGame={vi.fn()}
      />,
      container,
    );

    const twoBtn = getButtonByText("2 Players");
    expect(twoBtn.classList.contains("upward")).toBe(true);
    expect(twoBtn.textContent).toBe("");
    expect(twoBtn.querySelectorAll(".player-triangle").length).toBe(2);
    expect(twoBtn.querySelector(".player-triangle.red.upward")).not.toBeNull();
    expect(twoBtn.querySelector(".player-triangle.blue.downward")).not.toBeNull();

    const threeBtn = getButtonByText("3 Players");
    expect(threeBtn.classList.contains("downward")).toBe(true);
    expect(threeBtn.textContent).toBe("");
    expect(threeBtn.querySelectorAll(".player-triangle").length).toBe(3);
    expect(threeBtn.querySelector(".player-triangle.red.downward")).not.toBeNull();
    expect(threeBtn.querySelector(".player-triangle.blue.upward")).not.toBeNull();
    expect(threeBtn.querySelector(".player-triangle.green.downward")).not.toBeNull();
  });

  it("renders board size buttons as wireframe SVG silhouettes without text", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    render(
      <HomeScreen
        config={config}
        onChange={vi.fn()}
        onStartGame={vi.fn()}
      />,
      container,
    );

    const standardBtn = getButtonByText("Standard (12×35)");
    expect(standardBtn.classList.contains("downward")).toBe(true);
    expect(standardBtn.textContent).toBe("");
    expect(standardBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();

    const compactBtn = getButtonByText("Compact (18×17)");
    expect(compactBtn.classList.contains("upward")).toBe(true);
    expect(compactBtn.textContent).toBe("");
    expect(compactBtn.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it("sets initial aria-pressed states based on config", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    render(
      <HomeScreen
        config={config}
        onChange={vi.fn()}
        onStartGame={vi.fn()}
      />,
      container
    );

    expect(getButtonByText("2 Players").getAttribute("aria-pressed")).toBe(
      "true"
    );
    expect(getButtonByText("3 Players").getAttribute("aria-pressed")).toBe(
      "false"
    );
    expect(
      getButtonByText("Standard (12×35)").getAttribute("aria-pressed")
    ).toBe("true");
    expect(
      getButtonByText("Compact (18×17)").getAttribute("aria-pressed")
    ).toBe("false");
  });

  it("reflects 3-player and compact config in aria-pressed states", () => {
    const config: GameConfig = { numPlayers: 3, boardPreset: "compact" };
    render(
      <HomeScreen
        config={config}
        onChange={vi.fn()}
        onStartGame={vi.fn()}
      />,
      container
    );

    expect(getButtonByText("2 Players").getAttribute("aria-pressed")).toBe(
      "false"
    );
    expect(getButtonByText("3 Players").getAttribute("aria-pressed")).toBe(
      "true"
    );
    expect(
      getButtonByText("Standard (12×35)").getAttribute("aria-pressed")
    ).toBe("false");
    expect(
      getButtonByText("Compact (18×17)").getAttribute("aria-pressed")
    ).toBe("true");
  });

  it("calls onChange with numPlayers: 3 when 3 Players is clicked", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    const onChange = vi.fn();
    render(
      <HomeScreen
        config={config}
        onChange={onChange}
        onStartGame={vi.fn()}
      />,
      container
    );

    act(() => {
      getButtonByText("3 Players").click();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      numPlayers: 3,
      boardPreset: config.boardPreset,
    });
  });

  it("calls onChange with boardPreset: 'compact' when Compact (18×17) is clicked", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    const onChange = vi.fn();
    render(
      <HomeScreen
        config={config}
        onChange={onChange}
        onStartGame={vi.fn()}
      />,
      container
    );

    act(() => {
      getButtonByText("Compact (18×17)").click();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      numPlayers: config.numPlayers,
      boardPreset: "compact",
    });
  });

  it("calls onChange for 2 Players and Standard (12×35) when clicked", () => {
    const config: GameConfig = { numPlayers: 3, boardPreset: "compact" };
    const onChange = vi.fn();
    render(
      <HomeScreen
        config={config}
        onChange={onChange}
        onStartGame={vi.fn()}
      />,
      container
    );

    act(() => {
      getButtonByText("2 Players").click();
    });
    expect(onChange).toHaveBeenNthCalledWith(1, {
      numPlayers: 2,
      boardPreset: "compact",
    });

    act(() => {
      getButtonByText("Standard (12×35)").click();
    });
    expect(onChange).toHaveBeenNthCalledWith(2, {
      numPlayers: 3,
      boardPreset: "standard",
    });
  });

  it("calls onStartGame once when Start Game is clicked", () => {
    const config: GameConfig = { numPlayers: 2, boardPreset: "standard" };
    const onStartGame = vi.fn();
    render(
      <HomeScreen
        config={config}
        onChange={vi.fn()}
        onStartGame={onStartGame}
      />,
      container
    );

    const startBtn = getButtonByText("Start Game");
    expect(startBtn.id).toBe("startBtn");
    expect(startBtn.classList.contains("upward")).toBe(true);
    expect(startBtn.textContent).toBe("");
    expect(startBtn.querySelector("svg")).not.toBeNull();

    act(() => {
      startBtn.click();
    });

    expect(onStartGame).toHaveBeenCalledTimes(1);
  });
});
