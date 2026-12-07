import { createTriangleGame } from "../models/Game";
import { useCallback, useMemo, useState } from "preact/hooks";
import { Client } from "boardgame.io/react";
import { GameSurface } from "./GameSurface";
import {
  GameConfig,
  getBoardDimensions,
  getInitialGameConfig,
} from "../models/gameConfig";
import { HomeScreen } from "./HomeScreen";
import { AppNavigationContextProvider } from "./AppNavigationContext";

const createClient = (numPlayers: number, rows: number, cols: number) => {
  return Client({
    numPlayers,
    game: createTriangleGame(rows, cols),
    board: GameSurface,
  });
};

export const TriangleGameApp = () => {
  const [config, setConfig] = useState<GameConfig>(() =>
    getInitialGameConfig(window.location.search, window.innerWidth),
  );
  const [screen, setScreen] = useState<"home" | "game">("home");
  const [matchId, setMatchId] = useState(0);

  const GameClient = useMemo(() => {
    const [rows, cols] = getBoardDimensions(config.boardPreset);
    return createClient(config.numPlayers, rows, cols);
  }, [config.numPlayers, config.boardPreset, matchId]);

  const handleStartGame = useCallback(() => {
    setMatchId((id) => id + 1);
    setScreen("game");
  }, []);

  const handlePlayAgain = useCallback(() => {
    setMatchId((id) => id + 1);
  }, []);

  const handleReturnHome = useCallback(() => {
    setScreen("home");
  }, []);

  if (screen === "home") {
    return (
      <HomeScreen
        config={config}
        onChange={setConfig}
        onStartGame={handleStartGame}
      />
    );
  }

  return (
    <AppNavigationContextProvider
      onReturnHome={handleReturnHome}
      onPlayAgain={handlePlayAgain}
    >
      <GameClient key={matchId} />
    </AppNavigationContextProvider>
  );
};
