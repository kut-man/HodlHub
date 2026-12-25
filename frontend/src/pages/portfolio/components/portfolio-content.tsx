import { cn } from "cn";
import { ErrorState } from "@/components/shared/error-state";
import { PortfolioDetails } from "@/features/portfolios/components/portfolio-details";
import { PortfolioSkeleton } from "@/features/portfolios/components/portfolio-skeleton";
import { PortfoliosEmptyState } from "@/features/portfolios/components/portfolios-empty-state";
import { usePortfolio } from "@/features/portfolios/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { usePortfolios } from "@/features/portfolios/hooks/use-portfolios";

export function PortfolioContent() {
  const { portfolio } = usePortfolioContext();
  const portfoliosQuery = usePortfolios();
  const portfolioQuery = usePortfolio(portfolio?.id);

  if (portfoliosQuery.isError) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <ErrorState
          className="max-w-md"
          title="Couldn't load your portfolios"
          onRetry={() => portfoliosQuery.refetch()}
        />
      </div>
    );
  }

  if (!portfoliosQuery.isPending && !portfolio) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <PortfoliosEmptyState />
      </div>
    );
  }

  const isLoading = portfoliosQuery.isPending || portfolioQuery.isPending;

  return (
    <div className="grid w-full items-start">
      <div
        aria-hidden={!isLoading}
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,display] transition-discrete duration-200",
          isLoading ? "opacity-100" : "pointer-events-none hidden opacity-0"
        )}
      >
        <PortfolioSkeleton />
      </div>

      {!isLoading ? (
        <div className="col-start-1 row-start-1 flex min-w-0 animate-in flex-col gap-6 duration-200 fade-in-0">
          {portfolioQuery.isError ? (
            <ErrorState
              title="Couldn't load portfolio details"
              onRetry={() => portfolioQuery.refetch()}
            />
          ) : (
            <PortfolioDetails portfolio={portfolioQuery.data} />
          )}
        </div>
      ) : null}
    </div>
  );
}
