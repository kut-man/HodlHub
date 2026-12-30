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
        coin={{ name: statistics.bestName, ticker: statistics.bestTicker }}
        title={statistics.bestTicker}
        performance={statistics.bestPlPercentValue}
        profitLoss={statistics.bestPlValue}
      />
      <PortfolioPerformanceTile
        description="Worst Performer"
        coin={{ name: statistics.worstName, ticker: statistics.worstTicker }}
        title={statistics.worstTicker}
        performance={statistics.worstPlPercentValue}
        profitLoss={statistics.worstPlValue}
      />
    </div>
  );
}
