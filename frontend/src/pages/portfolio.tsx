import PortfolioList from "@/components/portfolio/portfolio-list/portfolio-list";
import { DataTable } from "@/components/portfolio/data-table/data-table";
import { useState, createContext, useEffect } from "react";
import PortfolioInsights from "@/components/portfolio/portfolio-insights";
import type { ApiResponse } from "@/lib/auth-context-provider";
import type {
  PortfolioFields,
  PortfolioListFields,
} from "@/components/portfolio/portfolio-dialog/portfolio-dialog-interfaces";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PORTFOLIO_URL } from "@/lib/api";
import EmptyDashboard from "@/components/portfolio/empty-dashboard";
import PortfolioHeader from "@/components/portfolio/portfolio-header/portfolio-header";
import EmptyTransaction from "@/components/portfolio/empty-transaction";
import type { AvatarValues } from "@/components/portfolio/portfolio-dialog/avatar-assets";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export interface GlobalContext {
  privacy: boolean;
  portfolio?: { id: number; name: string } & AvatarValues;
}

export const GlobalContext = createContext<GlobalContext>({ privacy: true });

function PortfolioContentSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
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

export default function Portfolio() {
  const [visibility, setVisibility] = useState(
    localStorage.getItem("privacyMode")
      ? localStorage.getItem("privacyMode") === "true"
      : true
  );
  const [portfolio, setPortfolio] = useState<GlobalContext["portfolio"]>();
  const [activePortfolio, setActivePortfolio] = useState<PortfolioFields>();

  const queryClient = useQueryClient();

  function changeVisibility() {
    setVisibility((prev) => {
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
    queryFn: async () => {
      const response = await fetch(PORTFOLIO_URL, {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) throw Error("Portfolio list fetch failed!");
      return await response.json();
    },
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (
      portfolioListData &&
      portfolioListData.data &&
      portfolioListData.data.length > 0
    ) {
      const selectedPortfolioId = sessionStorage.getItem("selectedPortfolio");
      const selectedPortfolio = selectedPortfolioId
        ? (portfolioListData.data.find(
            (p) => p.id == parseInt(selectedPortfolioId)
          ) ?? portfolioListData.data[0])
        : portfolioListData.data[0];

      setPortfolio({
        id: selectedPortfolio.id,
        name: selectedPortfolio.name,
        color: selectedPortfolio.color,
        avatar: selectedPortfolio.avatar,
      });
    }
  }, [portfolioListData]);

  const {
    data: portfolioData,
    isError: isPortfolioError,
    refetch: refetchPortfolio,
  } = useQuery<ApiResponse<PortfolioFields>>({
    queryKey: ["portfolio", portfolio?.id],
    queryFn: async () => {
      if (!portfolio?.id) return;
      const response = await fetch(`${PORTFOLIO_URL}/${portfolio.id}`, {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch portfolio data!");
      return await response.json();
    },
    enabled: !!portfolio,
  });

  useEffect(() => {
    if (portfolioData) {
      setActivePortfolio(portfolioData.data);

      // Update the portfolio list cache with the latest portfolio data
      queryClient.setQueryData(
        ["portfolio"],
        (oldData: ApiResponse<PortfolioListFields[]> | undefined) => {
          if (!oldData || !oldData.data) return oldData;

          return {
            ...oldData,
            data: oldData.data.map((p) =>
              p.id === portfolioData.data?.id
                ? { ...p, totalAmount: portfolioData.data.totalAmount }
                : p
            ),
          };
        }
      );
    }
  }, [portfolioData, queryClient]);

  const switchPortfolio = (portfolioValues: GlobalContext["portfolio"]) => {
    if (!portfolioValues || (portfolio && portfolio.id === portfolioValues.id))
      return;
    setPortfolio(portfolioValues);
    sessionStorage.setItem("selectedPortfolio", portfolioValues.id.toString());
  };

  return (
    <GlobalContext.Provider value={{ privacy: visibility, portfolio }}>
      <div className="flex min-h-screen w-full flex-row items-start max-md:flex-col">
        {isPortfolioListPending ? (
          <div className="mx-auto w-full max-w-6xl p-6">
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
        ) : portfolioListData?.data?.length ? (
          <SidebarProvider>
            <PortfolioList
              data={portfolioListData.data}
              switchPortfolio={switchPortfolio}
            />

            <main className="min-w-0 flex-1">
              <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur">
                <div className="flex min-w-0 items-center gap-2">
                  <SidebarTrigger />
                  <Separator
                    orientation="vertical"
                    className="h-4 data-vertical:self-center"
                  />
                  <span className="truncate text-sm font-medium text-muted-foreground">
                    {portfolio?.name ?? "Portfolio"}
                  </span>
                </div>
                <ThemeToggle />
              </header>
              <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
                {isPortfolioError ? (
                  <ErrorState
                    title="Couldn't load portfolio details"
                    onRetry={() => refetchPortfolio()}
                  />
                ) : !activePortfolio || portfolio?.id !== activePortfolio.id ? (
                  <PortfolioContentSkeleton />
                ) : activePortfolio.holdings ? (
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
            </main>
          </SidebarProvider>
        ) : (
          <EmptyDashboard />
        )}
      </div>
    </GlobalContext.Provider>
  );
}
