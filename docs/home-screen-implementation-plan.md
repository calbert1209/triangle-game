# Implementation Plan: Home Screen with Game Options

## Goal Description
Add a pre-game **Home Screen** to **Hikuidori** (`triangle-game`) so players can choose match options—specifically **2-player vs 3-player** and **Standard (`12×35`) vs Compact (`18×17`)** board size—before starting a `boardgame.io` match. The design was finalized in [docs/home-screen-design.md](file:///Users/albert/Projects/triangle-game/docs/home-screen-design.md).

Currently, `TriangleGameApp.tsx` reads `?players=3` and `?mobile=true` from `window.location.search` and immediately mounts a `boardgame.io` `Client`, with no way to switch options, rematch, or return to a start screen without editing the URL or refreshing.

```mermaid
stateDiagram-v2
    [*] --> HomeScreen: "Initial load (pre-filled from URL params + viewport)"
    HomeScreen --> ActiveGame: "Start Game (creates fresh Client)"
    ActiveGame --> HomeScreen: "Header Home (immediate if board empty, else confirm)"
    ActiveGame --> GameOver: "endIf triggers"
    GameOver --> ActiveGame: "Play Again (increments matchId)"
    GameOver --> HomeScreen: "Back to Home"
```

---

## Proposed Changes

### 1. Game Configuration Model

#### [NEW] [gameConfig.ts](file:///Users/albert/Projects/triangle-game/src/models/gameConfig.ts)
Add pure configuration types and helpers so URL parameter parsing, responsive board-size defaults, and dimension lookups are unit-testable without DOM dependencies:

```ts
import { DIMENSIONS, MOBILE_DIMENSIONS } from "./constants";

export type BoardPreset = "standard" | "compact";

export interface GameConfig {
  numPlayers: 2 | 3;
  boardPreset: BoardPreset;
}

export const MOBILE_BREAKPOINT_PX = 768;

export const getInitialGameConfig = (
  search: string,
  viewportWidth: number,
): GameConfig => {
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
};

export const getBoardDimensions = (preset: BoardPreset): [number, number] => {
  return preset === "compact" ? MOBILE_DIMENSIONS : DIMENSIONS;
};
```

#### [NEW] [gameConfig.test.ts](file:///Users/albert/Projects/triangle-game/src/models/gameConfig.test.ts)
Unit tests covering:
- Defaulting to `2` players and `"standard"` on wide viewports (`> 768px`), `"compact"` on narrow viewports (`<= 768px`).
- Pre-filling `numPlayers: 3` when `?players=3` is present.
- Overriding viewport default with `?mobile=true` (`"compact"`) and `?mobile=false` (`"standard"`).
- `getBoardDimensions` returning `DIMENSIONS` (`[14, 37]`) and `MOBILE_DIMENSIONS` (`[20, 19]`).

---

### 2. Home Screen & App Navigation

#### [NEW] [HomeScreen.tsx](file:///Users/albert/Projects/triangle-game/src/components/HomeScreen.tsx)
Create a beveled card component matching the existing `style.css` aesthetic (`--bevel-polygon`, player color accents, and triangle-inspired controls):
- **Title**: `Hikuidori`
- **How to Play**: Concise 2-line summary (e.g., *"Roll the die and stage that many triangles on your turn. Completely surround empty regions with your color to capture them automatically."*).
- **Player Count selector**: Toggle buttons for `2 Players` (Red vs Blue) and `3 Players` (Red vs Blue vs Green).
- **Board Size selector**: Toggle buttons for `Standard (12×35)` and `Compact (18×17)`.
- **Start Game button**: Calls `onStartGame()` to mount the `boardgame.io` client.

#### [MODIFY] [TriangleGameApp.tsx](file:///Users/albert/Projects/triangle-game/src/components/TriangleGameApp.tsx)
Refactor `TriangleGameApp` to manage `screen: "home" | "game"`, `config: GameConfig` (initialized once via `getInitialGameConfig(window.location.search, window.innerWidth)`), and `matchId: number`:
- When `screen === "home"`, render `<HomeScreen config={config} onChange={setConfig} onStartGame={handleStartGame} />`.
- When `screen === "game"`, render a `boardgame.io` `Client` keyed by `matchId` (plus `config.numPlayers` and `config.boardPreset`) so each new game or rematch starts with a clean `G` and `ctx`.
- Provide `onReturnHome` and `onPlayAgain` callbacks to `GameSurface` via a lightweight `AppNavigationContext` (or wrapper board component) so `GameHeader` and the game-over banner can trigger navigation without polluting `boardgame.io` game state.

---

### 3. Dynamic Board Memoization & In-Game / Post-Game Controls

#### [MODIFY] [GameContext.tsx](file:///Users/albert/Projects/triangle-game/src/components/GameContext.tsx)
Update the `useMemo` dependency array for `triangles` from `[]` to `[props.G.boardRows, props.G.boardCols]` (resolving the existing `TODO: deal with dynamic board size`).

#### [MODIFY] [GameBoard.tsx](file:///Users/albert/Projects/triangle-game/src/components/GameBoard.tsx)
Update `useMemo` and `useCallback` dependency arrays so board resizing works cleanly even without full remounts:
- `edgeCells`: `[G.boardRows, G.boardCols]`
- `onClick`: `[edgeCells, moves.pickCell]`
- `newViewBox`: `[G.boardRows, G.boardCols]`
- Also add `key={triangle.id}` on `<Cell />` if missing.

#### [MODIFY] [Icons.tsx](file:///Users/albert/Projects/triangle-game/src/components/Icons.tsx)
Add a `HomeIcon` SVG component matching the existing Lucide-style icons (`CheckMarkIcon`, `UndoIcon`, `DiceIcon`).

#### [MODIFY] [Header.tsx](file:///Users/albert/Projects/triangle-game/src/components/Header.tsx)
Add a **Home** button in the header:
- Checks `hasProgress = Object.keys(G.capturedCells).length > 0 || G.stagedCells.length > 0`.
- If `!hasProgress`, calls `onReturnHome()` immediately.
- If `hasProgress` (and `ctx.gameover === undefined`), reveals a lightweight inline confirmation prompt (*"Leave current game?"* with **Leave** / **Cancel** buttons) before calling `onReturnHome()`.

#### [MODIFY] [GameSurface.tsx](file:///Users/albert/Projects/triangle-game/src/components/GameSurface.tsx)
Enhance the `ctx.gameover !== undefined` view:
- Display the winner/draw result clearly (handling `gameover.draw` as well as `gameover.winner`).
- Add **Play Again** (calls `onPlayAgain`) and **Back to Home** (calls `onReturnHome`) buttons.

---

### 4. Styling

#### [MODIFY] [style.css](file:///Users/albert/Projects/triangle-game/src/style.css)
Add styles for:
- `.home-card` (centered beveled container using `var(--bevel-polygon)` and `var(--gray-50)`).
- `.option-group` and `.option-btn` (with active/selected state using the game's color palette).
- `.start-btn` and `.gameover-actions` buttons.
- `#homeBtn` and inline `.confirm-leave` banner in the header.

---

## Verification Plan

### Automated Tests
1. Run all unit tests (including new `gameConfig.test.ts`):
   ```sh
   npm test -- --run
   ```
2. Run TypeScript typechecking:
   ```sh
   npx tsc --noEmit
   ```
3. Run production build:
   ```sh
   npm run build
   ```

### Manual Verification
1. Start the dev server (`npm run dev`) and open `http://localhost:5173/`:
   - Verify the home screen renders by default with `2 Players` and `Standard (12×35)` selected on desktop, and `Compact (18×17)` selected when viewport width is `<= 768px`.
   - Open `http://localhost:5173/?players=3&mobile=true` and verify the home screen pre-selects `3 Players` and `Compact (18×17)` without auto-starting.
2. Start a 2-player and a 3-player game:
   - Verify the header counters (2 counters vs 3 counters) and board dimensions match the selected options.
   - Click the header **Home** button on an untouched board and verify it returns to the home screen immediately.
   - Stage or capture at least one cell, click **Home**, and verify the confirmation prompt appears before leaving.
3. Finish a game (or verify game-over state) and confirm **Play Again** resets the board with the same options and **Back to Home** returns to the home screen.
