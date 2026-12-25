import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";
import type { PortfolioStatistics } from "@/features/portfolio/types";
import { PortfolioPerformanceTile } from "./portfolio-performance-tile";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";

interface PortfolioPerformanceGridProps {
  statistics: PortfolioStatistics;
}

export function PortfolioPerformanceGrid({
  statistics,
}: PortfolioPerformanceGridProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
      <PortfolioPerformanceTile
        description="All-Time Profit"
        title={
          <PortfolioProfitLossLabel
            isNeutral
            className="text-foreground"
            profitLoss={statistics.totalPlValue}
          />
        }
        performance={statistics.totalPlPercentValue}
      />
      <PortfolioPerformanceTile
        description="Best Performer"
        avatarUrl={
          getCoinIcon(statistics.bestTicker) ?? getCoinIcon(statistics.bestName)
        }
        title={statistics.bestTicker}
        performance={statistics.bestPlPercentValue}
        profitLoss={statistics.bestPlValue}
      />
      <PortfolioPerformanceTile
        description="Worst Performer"
        avatarUrl={
          getCoinIcon(statistics.worstTicker) ??
          getCoinIcon(statistics.worstName)
        }
        title={statistics.worstTicker}
        performance={statistics.worstPlPercentValue}
        profitLoss={statistics.worstPlValue}
      />
    </div>
  );
}
