# Home Screen with Game Options — Design Document

This document specifies the design for adding a pre-game home screen to **Hikuidori** (`triangle-game`), allowing players to configure match options (player count and board size) before starting a `boardgame.io` match, and providing post-game and mid-game navigation.

## Terms

- **Home screen**: The pre-game landing view where players configure match options before launching a `boardgame.io` Client. *(Avoid: lobby, menu)*
- **Playable grid**: The interior `(boardRows - 2)` by `(boardCols - 2)` triangles excluding the 1-cell sentinel edge ring. *(Avoid: full grid)*

## Why

Add a home screen where players can pick game options like 2-player vs 3-player before starting a match, replacing the hidden URL-parameter-only setup with a discoverable UI while supporting rematches and returning home.

## Locked Decisions

### Q1: Which game options should players pick on the home screen?
**Decision: A (Player count: 2-player Red/Blue vs 3-player Red/Blue/Green) and B (Board size preset: Standard 12×35 vs Compact/Mobile 18×17)**

| Option | UX | Correct | Risk | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **A: Player count (2-player vs 3-player)** | good | good | good | good |
| **B: Board size preset (Standard 12×35 vs Compact 18×17)** | good | good | mixed | good |
| C: Custom board rows and columns inputs | mixed | mixed | poor | good |
| D: Custom player names or color selection | mixed | mixed | mixed | good |

Player count and board size preset map directly to `createTriangleGame(rows, cols)` and `DIMENSIONS` / `MOBILE_DIMENSIONS` in `src/models/constants.ts`, keeping the home screen clean. Selecting B carries a `mixed` risk because `GameContext.tsx` and `GameBoard.tsx` currently memoize `triangles`, `edgeCells`, and `newViewBox` with empty `[]` dependency arrays; switching board sizes without a page reload requires updating those dependency arrays (or remounting cleanly with a React `key`). Rejected C (adds validation and SVG scaling edge cases) and D (not needed for local pass-and-play and complicates color-coded counters).

### Q2: How should the home screen interact with existing URL query parameters?
**Decision: A (Show the home screen by default, and use URL params if present to pre-fill the options)**

| Option | UX | Correct | Risk | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **A: Show home screen by default, pre-fill from URL params** | good | good | good | good |
| B: Auto-start when URL params are present | mixed | good | mixed | good |
| C: Remove URL query parameter support completely | mixed | good | poor | good |

Showing the home screen by default while pre-filling from `?players=3` and `?mobile=true` gives every visitor the new home screen experience without breaking existing bookmarks. Rejected B (inconsistent landing behavior) and C (breaks existing parameterized links).

### Q3: How should players exit a match or start another game?
**Decision: A (Add Play Again and Home buttons on the game-over screen, plus a Home button in the header)**

| Option | UX | Correct | Risk | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **A: Play Again & Home on game-over + Home in header** | good | good | good | good |
| B: Play Again & Home only on game-over screen | mixed | good | good | good |
| C: Home button in header only | poor | good | good | good |

Providing both a game-over Play Again / Home pair and a persistent header Home button lets players rematch in one click after finishing or back out mid-game without refreshing the browser.

## Routine Choices

- **Q4 (Board size presets & default)**: Offer Standard (`12×35` playable / `14×37` grid) and Compact (`18×17` playable / `20×19` grid), defaulting to Compact on narrow viewports (`<= 768px`) unless overridden by URL params (`?mobile=true` or `?mobile=false`).
- **Q5 (Mid-game Home confirmation)**: Clicking the header Home button confirms only if at least one cell is captured or staged (`Object.keys(G.capturedCells).length > 0 || G.stagedCells.length > 0`); returns immediately on an untouched board.
- **Q6 (Home screen card content)**: Include the "Hikuidori" title, Player Count & Board Size selectors, Start Game button, and a concise 2-line How to Play summary inside a beveled card matching `style.css`.

## Verified Facts

- `src/components/TriangleGameApp.tsx` currently parses `window.location.search` for `players === "3"` and `mobile === "true"` and creates a `boardgame.io/react` `Client`.
- `src/models/constants.ts` defines `DIMENSIONS = [14, 37]` (12×35 playable) and `MOBILE_DIMENSIONS = [20, 19]` (18×17 playable).
- `src/components/GameContext.tsx` (`triangles`) and `src/components/GameBoard.tsx` (`edgeCells`, `onClick`, `newViewBox`) use `useMemo(..., [])` / `useCallback(..., [])` with `TODO: deal with dynamic board size` comments.
- `src/components/GameSurface.tsx` renders `<GameHeader />` and `<GameBoard />`, or a game-over banner when `ctx.gameover !== undefined`.

## Risks

- **Stale memoization on board size change**: If `GameContext` or `GameBoard` is reused across matches with different dimensions without updating `useMemo`/`useCallback` dependencies (or keying the `Client` by match ID and dimensions), the SVG `viewBox` and `triangles` list will be stale.
- **Rematch state reset**: Clicking "Play Again" must create a fresh `boardgame.io` `Client` instance (or increment a match key) so `G` and `ctx` reset cleanly.

## Deferred

None.

## Open Threads

None.
