import { BoardProps } from "boardgame.io/dist/types/packages/react";
import { TriangleGameState } from "../models/Game";
import { GameBoard } from "./GameBoard";
import { GameHeader } from "./Header";
import { GameContextProvider } from "./GameContext";
import { useAppNavigation } from "./AppNavigationContext";

export const GameSurface = (props: BoardProps<TriangleGameState>) => {
  const { onReturnHome, onPlayAgain } = useAppNavigation();
  return (
    <GameContextProvider {...props}>
      <div>
        <header>
          <GameHeader />
        </header>
        <main>
          {props.ctx.gameover === undefined ? (
            <GameBoard />
          ) : (
            <div class="gameover-card">
              <h2>THE GAME IS OVER!</h2>
              <p class="gameover-result">
                {props.ctx.gameover.draw
                  ? "🤝 Draw!"
                  : `🏆 ${["🟥", "🟦", "🟩"][Number(props.ctx.gameover.winner)]} 👑`}
              </p>
              <div class="gameover-actions">
                <button type="button" class="start-btn" onClick={onPlayAgain}>
                  Play Again
                </button>
                <button type="button" class="option-btn" onClick={onReturnHome}>
                  Back to Home
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </GameContextProvider>
  );
};
