import type { CHART_INTERVALS, PORTFOLIO_COLORS } from "./constants";

export type PortfolioColor = (typeof PORTFOLIO_COLORS)[number];

export type ChartInterval = (typeof CHART_INTERVALS)[number];

export interface PortfolioIcon {
  color: PortfolioColor;
  avatar: string;
}

export interface PortfolioInput extends PortfolioIcon {
  name: string;
}

export interface PortfolioSummary extends PortfolioInput {
  id: number;
  totalAmount: number;
}

export interface Portfolio extends PortfolioSummary {
  valueChange24h: number;
  valueChangePercentage24h: number;
  holdings: Holding[];
  statistics: PortfolioStatistics;
}

export interface Holding {
  ticker: string;
  name: string;
  quantity: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalValue: number;
  oneHourChangePercent: number;
  yesterdayChangePercent: number;
  sevenDaysChangePercent: number;
  plValue: number;
  plPercentValue: number;
}

export interface AssetIdentifier {
  portfolioId: number;
  ticker: string;
}

export interface PortfolioStatistics {
  totalPlValue: number;
  totalPlPercentValue: number;
  bestPlValue: number;
  bestPlPercentValue: number;
  bestName: string;
  bestTicker: string;
  worstPlValue: number;
  worstPlPercentValue: number;
  worstName: string;
  worstTicker: string;
}

export interface PortfolioHistoryPoint {
  date: string;
  value: number;
}
