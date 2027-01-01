import type {
  PORTFOLIO_HISTORY_INTERVALS,
  PORTFOLIO_COLORS,
} from "./constants";

export type PortfolioColor = (typeof PORTFOLIO_COLORS)[number];

export type PortfolioHistoryInterval =
  (typeof PORTFOLIO_HISTORY_INTERVALS)[number];

export interface PortfolioAvatarInput {
  color: PortfolioColor;
  avatar: string;
}

export interface PortfolioInput extends PortfolioAvatarInput {
  name: string;
}

export interface PortfolioSummary extends PortfolioInput {
  id: number;
  /** Missing while live prices are unavailable. */
  totalAmount?: number;
}

export interface Portfolio extends PortfolioSummary {
  totalAmount: number;
  valueChange24h: number;
  valueChangePercentage24h: number;
  holdings: PortfolioHolding[];
  statistics: PortfolioStatistics;
}

export interface PortfolioHolding {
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

export interface PortfolioHoldingDeleteInput {
  portfolioId: number;
  ticker: string;
}

export interface PortfolioImport {
  /** Missing in a preview, which saves nothing. */
  portfolioId?: number;
  rowCount: number;
  transactionCount: number;
  firstDate: string;
  lastDate: string;
  /** Of the times in the file, such as "UTC+01:00". */
  timeZone: string;
  holdings: { ticker: string; name: string; quantity: number }[];
  /** How many rows were left out, by their operation or coin. */
  skippedRows: Record<string, number>;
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

export interface PortfolioValueChange {
  amount: number;
  percentage: number;
}

export interface PortfolioHistoryPoint {
  date: string;
  value: number;
}
