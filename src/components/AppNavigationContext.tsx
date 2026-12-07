import { ComponentChildren, createContext } from "preact";
import { useContext } from "preact/hooks";

export interface AppNavigationContextValue {
  onReturnHome: () => void;
  onPlayAgain: () => void;
}

const AppNavigationContext = createContext<AppNavigationContextValue | null>(
  null,
);

export const AppNavigationContextProvider = ({
  children,
  onReturnHome,
  onPlayAgain,
}: AppNavigationContextValue & { children: ComponentChildren }) => (
  <AppNavigationContext.Provider value={{ onReturnHome, onPlayAgain }}>
    {children}
  </AppNavigationContext.Provider>
);

export const useAppNavigation = (): AppNavigationContextValue => {
  const context = useContext(AppNavigationContext);
  if (!context) {
    throw new Error(
      "useAppNavigation must be used within an AppNavigationContextProvider",
    );
  }
  return context;
};
