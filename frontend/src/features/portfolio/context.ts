import { createContext } from "react";
import type { PortfolioSummary } from "./types";

export interface PortfolioContextValue {
  portfolio?: PortfolioSummary;
  selectPortfolio: (id: number) => void;
  isBalanceVisible: boolean;
  toggleBalanceVisibility: () => void;
}

export const PortfolioContext = createContext<PortfolioContextValue | null>(
  null
);
