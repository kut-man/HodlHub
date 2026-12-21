import PortfolioList from "@/components/portfolio/portfolio-list/portfolio-list";
import { DataTable } from "@/components/portfolio/data-table/data-table";
import { useState } from "react";
import { Link } from "react-router";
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
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import {
  PortfolioContext,
  type PortfolioContextValue,
} from "@/lib/portfolio-context";
import AccountActions from "@/components/portfolio/portfolio-list/account-actions";

function PortfolioContentSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl" />
    </div>
  );
}

function getDefaultSidebarOpen() {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith("sidebar_state="));
  return match ? match.split("=")[1] === "true" : true;
}

export default function Portfolio() {
  const [showBalances, setShowBalances] = useState(
    localStorage.getItem("privacyMode")
      ? localStorage.getItem("privacyMode") === "true"
      : true
  );
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(
    () => {
      const saved = sessionStorage.getItem("selectedPortfolio");
      const parsed = saved ? Number.parseInt(saved, 10) : Number.NaN;
      return Number.isNaN(parsed) ? null : parsed;
    }
  );

  function changeVisibility() {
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
    portfolioValues: PortfolioContextValue["portfolio"]
  ) => {
    if (!portfolioValues || portfolio?.id === portfolioValues.id) return;
    setSelectedPortfolioId(portfolioValues.id);
    sessionStorage.setItem("selectedPortfolio", portfolioValues.id.toString());
  };

  return (
    <PortfolioContext value={{ showBalances, portfolio }}>
      <div className="min-h-screen w-full bg-background">
        {isPortfolioListPending ? (
          <div className="mx-auto w-full max-w-6xl p-4 sm:p-6">
            <PortfolioContentSkeleton />
          </div>
        ) : isPortfolioListError ? (
          <div className="flex min-h-screen w-full items-center justify-center p-6">
            <ErrorState
              className="max-w-md"
              title="Couldn't load your portfolios"
              onRetry={() => refetchPortfolioList()}
            />
          </div>
        ) : sidebarPortfolios?.length ? (
          <SidebarProvider defaultOpen={getDefaultSidebarOpen()}>
            <PortfolioList
              data={sidebarPortfolios}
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
                  <span className="truncate text-sm font-medium text-muted-foreground">
                    {portfolio?.name ?? "Portfolio"}
                  </span>
                </AppHeaderGroup>
                <AppHeaderGroup>
                  <ThemeToggle />
                </AppHeaderGroup>
              </AppHeader>
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6">
                {isPortfolioError ? (
                  <ErrorState
                    title="Couldn't load portfolio details"
                    onRetry={() => refetchPortfolio()}
                  />
                ) : !activePortfolio ? (
                  <PortfolioContentSkeleton />
                ) : activePortfolio.holdings?.length ? (
                  <>
                    <PortfolioInsights
                      data={activePortfolio}
                      changeVisibility={changeVisibility}
                    />
                    <DataTable data={activePortfolio.holdings} />
                  </>
                ) : (
                  <>
                    <PortfolioHeader
                      isEmptyPortfolio={true}
                      changeVisibility={changeVisibility}
                      totalAmount={0}
                      valueChange24h={0}
                      valueChangePercentage24h={0}
                    />

                    <EmptyTransaction />
                  </>
                )}
              </div>
            </SidebarInset>
          </SidebarProvider>
        ) : (
          <div className="flex min-h-screen flex-col">
            <AppHeader>
              <Link to="/" aria-label="HodlHub" className="flex items-center">
                <BrandLogo />
              </Link>
              <AppHeaderGroup>
                <ThemeToggle />
                <AccountActions compact />
              </AppHeaderGroup>
            </AppHeader>
            <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
              <EmptyDashboard />
            </div>
          </div>
        )}
      </div>
    </PortfolioContext>
  );
}
