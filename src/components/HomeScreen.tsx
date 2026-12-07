import type { GameConfig } from "../models/gameConfig";

export interface HomeScreenProps {
  config: GameConfig;
  onChange: (next: GameConfig) => void;
  onStartGame: () => void;
}

/**
 * Landing screen for configuring player count and board size before starting a match.
 */
export const HomeScreen = ({
  config,
  onChange,
  onStartGame,
}: HomeScreenProps) => {
  return (
    <main class="home-card">
      <h1 class="home-title">Hikuidori</h1>
      <p class="home-rules">
        Roll the die and stage that many triangles on your turn. Completely
        surround empty regions with your color to capture them automatically.
      </p>

      <div class="option-group">
        <span class="option-label" id="players-label">
          Players
        </span>
        <div
          class="option-buttons"
          role="group"
          aria-labelledby="players-label"
        >
          <button
            type="button"
            class="option-btn"
            aria-pressed={config.numPlayers === 2 ? "true" : "false"}
            onClick={() => onChange({ ...config, numPlayers: 2 })}
          >
            2 Players
            <span class="option-sub">Red vs Blue</span>
          </button>
          <button
            type="button"
            class="option-btn"
            aria-pressed={config.numPlayers === 3 ? "true" : "false"}
            onClick={() => onChange({ ...config, numPlayers: 3 })}
          >
            3 Players
            <span class="option-sub">Red vs Blue vs Green</span>
          </button>
        </div>
      </div>

      <div class="option-group">
        <span class="option-label" id="board-size-label">
          Board Size
        </span>
        <div
          class="option-buttons"
          role="group"
          aria-labelledby="board-size-label"
        >
          <button
            type="button"
            class="option-btn"
            aria-pressed={config.boardPreset === "standard" ? "true" : "false"}
            onClick={() => onChange({ ...config, boardPreset: "standard" })}
          >
            Standard (12×35)
          </button>
          <button
            type="button"
            class="option-btn"
            aria-pressed={config.boardPreset === "compact" ? "true" : "false"}
            onClick={() => onChange({ ...config, boardPreset: "compact" })}
          >
            Compact (18×17)
          </button>
        </div>
      </div>

      <button type="button" class="start-btn" onClick={onStartGame}>
        Start Game
      </button>
    </main>
  );
};
