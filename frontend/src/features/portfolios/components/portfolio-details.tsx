import type { Portfolio } from "@/features/portfolios/types";
import { AssetsTable } from "./assets-table";
import { HoldingsEmptyState } from "./holdings-empty-state";
import { PortfolioHeader } from "./portfolio-header";
import { PortfolioInsights } from "./portfolio-insights";

interface PortfolioDetailsProps {
  portfolio: Portfolio;
}

export function PortfolioDetails({ portfolio }: PortfolioDetailsProps) {
  if (!portfolio.holdings?.length) {
    return (
      <>
        <PortfolioHeader totalAmount={0} />
        <HoldingsEmptyState portfolioId={portfolio.id} />
      </>
    );
  }

  return (
    <>
      <PortfolioInsights portfolio={portfolio} />
      <AssetsTable holdings={portfolio.holdings} />
    </>
  );
}
