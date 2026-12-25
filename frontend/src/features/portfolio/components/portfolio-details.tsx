import type { Portfolio } from "@/features/portfolio/types";
import { PortfolioChartGrid } from "./portfolio-chart-grid";
import { PortfolioHeader } from "./portfolio-header";
import { PortfolioHoldingsEmptyState } from "./portfolio-holdings-empty-state";
import { PortfolioHoldingsTable } from "./portfolio-holdings-table";
import { PortfolioPerformanceGrid } from "./portfolio-performance-grid";

interface PortfolioDetailsProps {
  portfolio: Portfolio;
  isChartGridVisible: boolean;
  onChartGridVisibleChange: (isVisible: boolean) => void;
}

export function PortfolioDetails({
  portfolio,
  isChartGridVisible,
  onChartGridVisibleChange,
}: PortfolioDetailsProps) {
  if (!portfolio.holdings?.length) {
    return (
      <>
        <PortfolioHeader totalAmount={0} />
        <PortfolioHoldingsEmptyState portfolioId={portfolio.id} />
      </>
    );
  }

  return (
    <>
      <PortfolioHeader
        totalAmount={portfolio.totalAmount}
        valueChange={{
          amount: portfolio.valueChange24h,
          percentage: portfolio.valueChangePercentage24h,
        }}
        isChartGridVisible={isChartGridVisible}
        onChartGridVisibleChange={onChartGridVisibleChange}
      />
      <PortfolioPerformanceGrid statistics={portfolio.statistics} />
      {isChartGridVisible ? (
        <PortfolioChartGrid holdings={portfolio.holdings} />
      ) : null}
      <PortfolioHoldingsTable holdings={portfolio.holdings} />
    </>
  );
}
