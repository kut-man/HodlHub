import { createContext, useContext } from "react";
import type { AvatarValues } from "./constants";

export interface PortfolioContextValue {
  showBalances: boolean;
  portfolio?: { id: number; name: string } & AvatarValues;
}

export const PortfolioContext = createContext<PortfolioContextValue | null>(
  null
);

export function usePortfolioContext() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error(
      "usePortfolioContext must be used within a PortfolioContext provider"
    );
  }
  return context;
}
