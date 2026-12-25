import { cryptoAssets } from "@/features/coins/utils/get-coin-icon";
import type { Holding } from "@/features/portfolios/types";
import type { AssetsInfo } from "@/features/portfolios/components/assets-table-features";

export function mapHoldingsToAssetsInfo(holdings: Holding[]): AssetsInfo[] {
  return holdings.map((holding) => ({
    name: {
      name: holding.name,
      ticker: holding.ticker,
      iconURL: cryptoAssets[holding.ticker]?.logo || "",
    },
    price: holding.currentPrice,
    hourChange: holding.oneHourChangePercent,
    dayChange: holding.yesterdayChangePercent,
    weekChange: holding.sevenDaysChangePercent,
    holdings: {
      amount: `${holding.quantity} ${holding.ticker}`,
      value: holding.totalValue,
    },
    averageBuyPrice: holding.averagePurchasePrice,
    profitLoss: {
      value: holding.plValue,
      percent: holding.plPercentValue,
    },
  }));
}
