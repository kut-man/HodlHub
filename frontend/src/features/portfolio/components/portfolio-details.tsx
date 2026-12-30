import type { Portfolio } from "@/features/portfolio/types";
import { PortfolioChartGrid } from "./portfolio-chart-grid";
import { PortfolioHeader } from "./portfolio-header";
import { PortfolioHoldingsEmptyState } from "./portfolio-holdings-empty-state";
import { PortfolioPerformanceGrid } from "./portfolio-performance-grid";
import { PortfolioTablesCard } from "./portfolio-tables-card";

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

  const hasValues = portfolio.holdings.some(
    ({ totalValue }) => totalValue !== undefined
  );

  return (
    <>
      <PortfolioHeader
        totalAmount={portfolio.totalAmount}
        valueChange={
          hasValues
            ? {
                amount: portfolio.valueChange24h,
                percentage: portfolio.valueChangePercentage24h,
              }
            : undefined
        }
        isChartGridVisible={isChartGridVisible}
        onChartGridVisibleChange={
          hasValues ? onChartGridVisibleChange : undefined
        }
      />
      {hasValues ? (
        <PortfolioPerformanceGrid statistics={portfolio.statistics} />
      ) : null}
      {hasValues && isChartGridVisible ? (
        <PortfolioChartGrid holdings={portfolio.holdings} />
      ) : null}
      <PortfolioTablesCard portfolio={portfolio} />
    </>
  );
}
