import { skipToken, useQuery } from "@tanstack/react-query";
import type {
  PortfolioHistoryInterval,
  PortfolioHistoryPoint,
} from "@/features/portfolio/types";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioHistory(
  id: number | undefined,
  interval: PortfolioHistoryInterval
) {
  return useQuery({
    queryKey: queryKeys.portfolioHistory(id, interval),
    queryFn: id
      ? () =>
          apiRequest<PortfolioHistoryPoint[]>(
            `/portfolio/${id}/chart/${interval}`,
            { fallbackError: "Failed to fetch historical chart data" }
          )
      : skipToken,
  });
}
