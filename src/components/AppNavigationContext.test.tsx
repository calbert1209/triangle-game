// @vitest-environment happy-dom
import { render } from "preact";
import { act } from "preact/test-utils";
import { vi } from "vitest";
import {
  AppNavigationContextProvider,
  useAppNavigation,
} from "./AppNavigationContext";
import { HomeIcon } from "./Icons";

describe("AppNavigationContext", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  it("throws when useAppNavigation is called outside AppNavigationContextProvider", () => {
    const Consumer = () => {
      useAppNavigation();
      return null;
    };

    expect(() => {
      act(() => {
        render(<Consumer />, container);
      });
    }).toThrow(
      "useAppNavigation must be used within an AppNavigationContextProvider",
    );
  });

  it("provides onReturnHome and onPlayAgain callbacks inside AppNavigationContextProvider", () => {
    const onReturnHome = vi.fn();
    const onPlayAgain = vi.fn();
    let capturedNavigation: ReturnType<typeof useAppNavigation> | null = null;

    const Consumer = () => {
      capturedNavigation = useAppNavigation();
      return (
        <div>
          <button type="button" onClick={capturedNavigation.onReturnHome}>
            Home
          </button>
          <button type="button" onClick={capturedNavigation.onPlayAgain}>
            Play Again
          </button>
        </div>
      );
    };

    act(() => {
      render(
        <AppNavigationContextProvider
          onReturnHome={onReturnHome}
          onPlayAgain={onPlayAgain}
        >
          <Consumer />
        </AppNavigationContextProvider>,
        container,
      );
    });

    expect(capturedNavigation).not.toBeNull();
    expect(capturedNavigation!.onReturnHome).toBe(onReturnHome);
    expect(capturedNavigation!.onPlayAgain).toBe(onPlayAgain);

    const buttons = container.querySelectorAll("button");
    act(() => {
      buttons[0].click();
      buttons[1].click();
    });

    expect(onReturnHome).toHaveBeenCalledTimes(1);
    expect(onPlayAgain).toHaveBeenCalledTimes(1);
  });
});

describe("HomeIcon", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    render(null, container);
    container.remove();
  });

  it("renders an svg element with aria-hidden='true'", () => {
    act(() => {
      render(<HomeIcon />, container);
    });

    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });
});
