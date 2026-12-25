import { useState } from "react";
import { getCoinIcon } from "@/features/coins/utils/get-coin-icon";
import type { Portfolio } from "@/features/portfolios/types";
import { ChartGrid } from "./chart-grid";
import { PerformanceTile } from "./performance-tile";
import { PortfolioHeader } from "./portfolio-header";

interface PortfolioInsightsProps {
  portfolio: Portfolio;
}

export function PortfolioInsights({ portfolio }: PortfolioInsightsProps) {
  const [isChartGridVisible, setIsChartGridVisible] = useState(true);
  const { holdings, statistics } = portfolio;

  return (
    <>
      <PortfolioHeader
        totalAmount={portfolio.totalAmount}
        valueChange={{
          amount: portfolio.valueChange24h,
          percentage: portfolio.valueChangePercentage24h,
        }}
        isChartGridVisible={isChartGridVisible}
        onChartGridVisibleChange={setIsChartGridVisible}
      />
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <PerformanceTile
          description="All-Time Profit"
          title={statistics.totalPlValue}
          performance={statistics.totalPlPercentValue}
        />
        <PerformanceTile
          description="Best Performer"
          avatarUrl={
            getCoinIcon(statistics.bestTicker) ??
            getCoinIcon(statistics.bestName)
          }
          title={statistics.bestTicker}
          performance={statistics.bestPlPercentValue}
          profitLoss={statistics.bestPlValue}
        />
        <PerformanceTile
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
      {isChartGridVisible ? <ChartGrid holdings={holdings} /> : null}
    </>
  );
}
