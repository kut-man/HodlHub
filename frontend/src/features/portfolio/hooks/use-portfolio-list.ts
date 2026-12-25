import { useQuery } from "@tanstack/react-query";
import type { PortfolioSummary } from "@/features/portfolio/types";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioList() {
  return useQuery({
    queryKey: queryKeys.portfolioList,
    queryFn: () =>
      apiRequest<PortfolioSummary[]>("/portfolio", {
        fallbackError: "Couldn't load your portfolios",
      }),
    refetchOnWindowFocus: false,
  });
}
