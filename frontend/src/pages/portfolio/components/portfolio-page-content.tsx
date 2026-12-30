import { useState } from "react";
import { cn } from "cn";
import { ErrorState } from "@/components/shared/error-state";
import { PortfolioDetails } from "@/features/portfolio/components/portfolio-details";
import { PortfolioListEmptyState } from "@/features/portfolio/components/portfolio-list-empty-state";
import { PortfolioOutdatedAlert } from "@/features/portfolio/components/portfolio-outdated-alert";
import { PortfolioSkeleton } from "@/features/portfolio/components/portfolio-skeleton";
import { usePortfolio } from "@/features/portfolio/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioList } from "@/features/portfolio/hooks/use-portfolio-list";

export function PortfolioPageContent() {
  const { portfolio } = usePortfolioContext();
  const portfoliosQuery = usePortfolioList();
  const portfolioQuery = usePortfolio(portfolio?.id);
  const [isChartGridVisible, setIsChartGridVisible] = useState(true);

  if (portfoliosQuery.isError && !portfoliosQuery.data) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <ErrorState
          className="max-w-md"
          title="Couldn't load your portfolios"
          error={portfoliosQuery.error}
          onRetry={() => portfoliosQuery.refetch()}
        />
      </div>
    );
  }

  if (!portfoliosQuery.isPending && !portfolio) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <PortfolioListEmptyState />
      </div>
    );
  }

  const refreshError = portfolioQuery.error ?? portfoliosQuery.error;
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
          {portfolioQuery.isError && !portfolioQuery.data ? (
            <ErrorState
              title="Couldn't load portfolio details"
              error={portfolioQuery.error}
              onRetry={() => portfolioQuery.refetch()}
            />
          ) : (
            <>
              {refreshError ? (
                <PortfolioOutdatedAlert
                  error={refreshError}
                  updatedAt={portfolioQuery.dataUpdatedAt}
                  onRetry={() => {
                    portfoliosQuery.refetch();
                    portfolioQuery.refetch();
                  }}
                />
              ) : null}
              <PortfolioDetails
                portfolio={portfolioQuery.data}
                isChartGridVisible={isChartGridVisible}
                onChartGridVisibleChange={setIsChartGridVisible}
              />
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
