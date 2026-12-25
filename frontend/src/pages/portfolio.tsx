import PortfolioList from "@/components/portfolio/portfolio-list/portfolio-list";
import { DataTable } from "@/components/portfolio/data-table/data-table";
import { useState } from "react";
import { cn } from "cn";
import PortfolioInsights from "@/components/portfolio/portfolio-insights";
import type { ApiResponse } from "@/lib/auth-context";
import type {
  PortfolioFields,
  PortfolioListFields,
} from "@/components/portfolio/portfolio-dialog/portfolio-dialog-interfaces";
import { skipToken, useQuery } from "@tanstack/react-query";
import { apiFetch, PORTFOLIO_URL } from "@/lib/api";
import EmptyDashboard from "@/components/portfolio/empty-dashboard";
import PortfolioHeader from "@/components/portfolio/portfolio-header/portfolio-header";
import EmptyTransaction from "@/components/portfolio/empty-transaction";
import { PortfolioContentSkeleton } from "@/components/portfolio/portfolio-content-skeleton";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import {
  PortfolioContext,
  type PortfolioContextValue,
} from "@/lib/portfolio-context";

function getDefaultSidebarOpen() {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("sidebar_state="));
  return match ? match.split("=")[1] === "true" : true;
}

function getSavedPortfolioId() {
  const saved = sessionStorage.getItem("selectedPortfolio");
  const parsed = saved ? Number.parseInt(saved, 10) : Number.NaN;
  return Number.isNaN(parsed) ? null : parsed;
}

interface PortfolioDetailsProps {
  portfolio?: PortfolioFields;
  isError: boolean;
  onRetry: () => void;
  onToggleVisibility: () => void;
}

function PortfolioDetails({
  portfolio,
  isError,
  onRetry,
  onToggleVisibility,
}: PortfolioDetailsProps) {
  if (isError) {
    return (
      <ErrorState title="Couldn't load portfolio details" onRetry={onRetry} />
    );
  }

  if (!portfolio) return null;

  if (!portfolio.holdings?.length) {
    return (
      <>
        <PortfolioHeader
          isEmptyPortfolio
          changeVisibility={onToggleVisibility}
          totalAmount={0}
          valueChange24h={0}
          valueChangePercentage24h={0}
        />
        <EmptyTransaction />
      </>
    );
  }

  return (
    <>
      <PortfolioInsights
        data={portfolio}
        changeVisibility={onToggleVisibility}
      />
      <DataTable data={portfolio.holdings} />
    </>
  );
}

interface PortfolioBodyProps {
  isListPending: boolean;
  isListError: boolean;
  hasPortfolios: boolean;
  isLoading: boolean;
  isPortfolioError: boolean;
  activePortfolio?: PortfolioFields;
  onRetryList: () => void;
  onRetryPortfolio: () => void;
  onToggleVisibility: () => void;
}

function PortfolioBody({
  isListPending,
  isListError,
  hasPortfolios,
  isLoading,
  isPortfolioError,
  activePortfolio,
  onRetryList,
  onRetryPortfolio,
  onToggleVisibility,
}: PortfolioBodyProps) {
  if (isListError) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <ErrorState
          className="max-w-md"
          title="Couldn't load your portfolios"
          onRetry={onRetryList}
        />
      </div>
    );
  }

  if (!isListPending && !hasPortfolios) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <EmptyDashboard />
      </div>
    );
  }

  return (
    <div className="grid w-full items-start">
      <div
        aria-hidden={!isLoading}
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,display] transition-discrete duration-200",
          isLoading ? "opacity-100" : "pointer-events-none hidden opacity-0"
        )}
      >
        <PortfolioContentSkeleton />
      </div>

      {!isLoading && (
        <div className="col-start-1 row-start-1 flex min-w-0 flex-col gap-6 animate-in fade-in-0 duration-200">
          <PortfolioDetails
            portfolio={activePortfolio}
            isError={isPortfolioError}
            onRetry={onRetryPortfolio}
            onToggleVisibility={onToggleVisibility}
          />
        </div>
      )}
    </div>
  );
}

export default function Portfolio() {
  const [showBalances, setShowBalances] = useState(
    () => localStorage.getItem("privacyMode") !== "false"
  );
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(
    getSavedPortfolioId
  );

  function toggleVisibility() {
    setShowBalances((prev) => {
      localStorage.setItem("privacyMode", (!prev).toString());
      return !prev;
    });
  }

  const {
    data: portfolioListData,
    isPending: isPortfolioListPending,
    isError: isPortfolioListError,
    refetch: refetchPortfolioList,
  } = useQuery<ApiResponse<PortfolioListFields[]>>({
    queryKey: ["portfolio"],
    queryFn: () =>
      apiFetch<ApiResponse<PortfolioListFields[]>>(PORTFOLIO_URL, {
        fallbackError: "Couldn't load your portfolios",
      }),
    refetchOnWindowFocus: false,
  });

  const portfolios = portfolioListData?.data;
  const selectedPortfolio =
    (selectedPortfolioId !== null
      ? portfolios?.find((p) => p.id === selectedPortfolioId)
      : undefined) ?? portfolios?.[0];

  const portfolio: PortfolioContextValue["portfolio"] = selectedPortfolio
    ? {
        id: selectedPortfolio.id,
        name: selectedPortfolio.name,
        color: selectedPortfolio.color,
        avatar: selectedPortfolio.avatar,
      }
    : undefined;

  const {
    data: portfolioData,
    isError: isPortfolioError,
    refetch: refetchPortfolio,
  } = useQuery<ApiResponse<PortfolioFields>>({
    queryKey: ["portfolio", portfolio?.id],
    queryFn: portfolio?.id
      ? () =>
          apiFetch<ApiResponse<PortfolioFields>>(
            `${PORTFOLIO_URL}/${portfolio.id}`,
            { fallbackError: "Couldn't load portfolio details" }
          )
      : skipToken,
  });

  const activePortfolio = portfolioData?.data;
  const sidebarPortfolios =
    portfolios && activePortfolio
      ? portfolios.map((p) =>
          p.id === activePortfolio.id
            ? { ...p, totalAmount: activePortfolio.totalAmount }
            : p
        )
      : portfolios;

  const switchPortfolio = (
    next: PortfolioContextValue["portfolio"]
  ) => {
    if (!next || portfolio?.id === next.id) return;
    setSelectedPortfolioId(next.id);
    sessionStorage.setItem("selectedPortfolio", next.id.toString());
  };

  const isLoading =
    isPortfolioListPending || (!isPortfolioError && !activePortfolio);

  return (
    <PortfolioContext value={{ showBalances, portfolio }}>
      <SidebarProvider defaultOpen={getDefaultSidebarOpen()}>
        <PortfolioList
          data={sidebarPortfolios ?? []}
          isLoading={isPortfolioListPending}
          switchPortfolio={switchPortfolio}
        />

        <SidebarInset className="min-w-0">
          <AppHeader>
            <AppHeaderGroup>
              <SidebarTrigger />
              <Separator
                orientation="vertical"
                className="h-4 data-vertical:self-center"
              />
              {isPortfolioListPending ? (
                <Skeleton className="h-4 w-28" />
              ) : (
                <span className="truncate text-sm font-medium text-muted-foreground">
                  {portfolio?.name ?? "Portfolios"}
                </span>
              )}
            </AppHeaderGroup>
            <AppHeaderGroup>
              <ThemeToggle />
            </AppHeaderGroup>
          </AppHeader>

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
            <PortfolioBody
              isListPending={isPortfolioListPending}
              isListError={isPortfolioListError}
              hasPortfolios={Boolean(sidebarPortfolios?.length)}
              isLoading={isLoading}
              isPortfolioError={isPortfolioError}
              activePortfolio={activePortfolio}
              onRetryList={() => refetchPortfolioList()}
              onRetryPortfolio={() => refetchPortfolio()}
              onToggleVisibility={toggleVisibility}
            />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </PortfolioContext>
  );
}
