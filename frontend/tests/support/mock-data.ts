import type { Coin } from "@/features/coin/types";
import type {
  Portfolio,
  PortfolioHistoryPoint,
  PortfolioHolding,
  PortfolioSummary,
} from "@/features/portfolio/types";
import type { Transaction } from "@/features/transaction/types";
import type { User } from "@/features/user/types";

export const NOW = new Date("2026-01-15T12:00:00Z");

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const USER: User = {
  name: "Satoshi Nakamoto",
  email: "satoshi@example.com",
  avatar: "https://avatars.example.com/satoshi.svg",
};

export const COINS: Coin[] = [
  { ticker: "BTC", name: "Bitcoin", currentPrice: 95_000 },
  { ticker: "ETH", name: "Ethereum", currentPrice: 3_400 },
  { ticker: "SOL", name: "Solana", currentPrice: 200 },
  { ticker: "ADA", name: "Cardano", currentPrice: 0.9 },
  { ticker: "DOGE", name: "Dogecoin", currentPrice: 0.32 },
  { ticker: "USDT", name: "Tether", currentPrice: 1 },
];

const HOLDINGS: PortfolioHolding[] = [
  {
    ticker: "BTC",
    name: "Bitcoin",
    quantity: 0.8,
    averagePurchasePrice: 60_000,
    currentPrice: 95_000,
    totalValue: 76_000,
    oneHourChangePercent: 0.42,
    yesterdayChangePercent: 2.15,
    sevenDaysChangePercent: 6.8,
    plValue: 28_000,
    plPercentValue: 58.33,
  },
  {
    ticker: "ETH",
    name: "Ethereum",
    quantity: 10,
    averagePurchasePrice: 2_900,
    currentPrice: 3_400,
    totalValue: 34_000,
    oneHourChangePercent: -0.18,
    yesterdayChangePercent: 1.4,
    sevenDaysChangePercent: 3.25,
    plValue: 5_000,
    plPercentValue: 17.24,
  },
  {
    ticker: "SOL",
    name: "Solana",
    quantity: 50,
    averagePurchasePrice: 230,
    currentPrice: 200,
    totalValue: 10_000,
    oneHourChangePercent: -0.6,
    yesterdayChangePercent: -3.1,
    sevenDaysChangePercent: -8.45,
    plValue: -1_500,
    plPercentValue: -13.04,
  },
];

const MAIN_PORTFOLIO = {
  id: 1,
  name: "Main Portfolio",
  color: "oklch(70.5% 0.213 47.604)",
  avatar: "🚀",
  totalAmount: 120_000,
} satisfies PortfolioSummary;

export const PORTFOLIOS: PortfolioSummary[] = [
  MAIN_PORTFOLIO,
  {
    id: 2,
    name: "Cold Storage",
    color: "oklch(68.5% 0.169 237.323)",
    avatar: "💎",
    totalAmount: 64_250.5,
  },
];

export const PORTFOLIO: Portfolio = {
  ...MAIN_PORTFOLIO,
  valueChange24h: 1_768.2,
  valueChangePercentage24h: 1.5,
  holdings: HOLDINGS,
  statistics: {
    totalPlValue: 31_500,
    totalPlPercentValue: 35.59,
    bestPlValue: 28_000,
    bestPlPercentValue: 58.33,
    bestName: "Bitcoin",
    bestTicker: "BTC",
    worstPlValue: -1_500,
    worstPlPercentValue: -13.04,
    worstName: "Solana",
    worstTicker: "SOL",
  },
};

export const PORTFOLIO_HISTORY: PortfolioHistoryPoint[] = [
  98_000, 101_500, 99_200, 104_800, 108_300, 106_100, 111_700, 109_400, 114_900,
  117_600, 115_200, 120_000,
].map((value, index, values) => ({
  date: new Date(
    NOW.getTime() - (values.length - 1 - index) * DAY_IN_MS
  ).toISOString(),
  value,
}));

export const SOLD_PORTFOLIO: Portfolio = {
  ...PORTFOLIO,
  totalAmount: 0,
  valueChange24h: 0,
  valueChangePercentage24h: 0,
  holdings: HOLDINGS.map((holding) => ({
    ...holding,
    quantity: 0,
    averagePurchasePrice: 0,
    totalValue: 0,
  })),
};

export const TRANSACTIONS: Transaction[] = [
  {
    id: 4,
    transactionType: "sell",
    ticker: "BTC",
    name: "Bitcoin",
    amount: "0.2",
    currency: "USDT",
    pricePerCoin: "92000",
    total: "18400",
    value: 18_400,
    date: "2026-01-10T15:45:00Z",
  },
  {
    id: 3,
    transactionType: "buy",
    ticker: "SOL",
    name: "Solana",
    amount: "50",
    currency: "USDT",
    pricePerCoin: "230",
    total: "11500",
    value: 11_500,
    date: "2025-12-20T08:05:00Z",
  },
  {
    id: 2,
    transactionType: "buy",
    ticker: "ETH",
    name: "Ethereum",
    amount: "10",
    currency: "USD",
    pricePerCoin: "2900",
    total: "29000",
    value: 29_000,
    date: "2025-11-03T18:20:00Z",
  },
  {
    id: 1,
    transactionType: "buy",
    ticker: "BTC",
    name: "Bitcoin",
    amount: "1",
    currency: "USD",
    pricePerCoin: "60000",
    total: "60000",
    value: 60_000,
    date: "2025-10-01T09:30:00Z",
  },
];
