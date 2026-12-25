import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchPortfolioHistory } from "@/features/portfolios/api";
import type { ChartInterval } from "@/features/portfolios/types";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioHistory(
  id: number | undefined,
  interval: ChartInterval
) {
  return useQuery({
    queryKey: queryKeys.portfolioHistory(id, interval),
    queryFn: id ? () => fetchPortfolioHistory(id, interval) : skipToken,
  });
}
