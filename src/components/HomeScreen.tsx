import type { GameConfig } from "../models/gameConfig";
import {
  CheckMarkIcon,
  CompactBoardIcon,
  StandardBoardIcon,
} from "./Icons";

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
            aria-label="2 Players"
            aria-pressed={config.numPlayers === 2 ? "true" : "false"}
            onClick={() => onChange({ ...config, numPlayers: 2 })}
          >
            <span class="player-triangles" aria-hidden="true">
              <span class="player-triangle red upward" />
              <span class="player-triangle blue downward" />
            </span>
          </button>
          <button
            type="button"
            class="option-btn"
            aria-label="3 Players"
            aria-pressed={config.numPlayers === 3 ? "true" : "false"}
            onClick={() => onChange({ ...config, numPlayers: 3 })}
          >
            <span class="player-triangles" aria-hidden="true">
              <span class="player-triangle red upward" />
              <span class="player-triangle blue downward" />
              <span class="player-triangle green upward" />
            </span>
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
            aria-label="Standard (12×35)"
            aria-pressed={config.boardPreset === "standard" ? "true" : "false"}
            onClick={() => onChange({ ...config, boardPreset: "standard" })}
          >
            <StandardBoardIcon />
          </button>
          <button
            type="button"
            class="option-btn"
            aria-label="Compact (18×17)"
            aria-pressed={config.boardPreset === "compact" ? "true" : "false"}
            onClick={() => onChange({ ...config, boardPreset: "compact" })}
          >
            <CompactBoardIcon />
          </button>
        </div>
      </div>

      <button
        id="startBtn"
        type="button"
        class="option-btn"
        aria-label="Start Game"
        onClick={onStartGame}
      >
        <span class="start-triangle upward" aria-hidden="true">
          <CheckMarkIcon />
        </span>
      </button>
    </main>
  );
};
