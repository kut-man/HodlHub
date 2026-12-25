import { skipToken, useQuery } from "@tanstack/react-query";
import { fetchPortfolio } from "@/features/portfolios/api";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolio(id?: number) {
  return useQuery({
    queryKey: queryKeys.portfolio(id),
    queryFn: id ? () => fetchPortfolio(id) : skipToken,
  });
}
