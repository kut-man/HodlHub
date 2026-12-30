import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";

/** Reloads the list, the open portfolio, its chart and its transactions. */
export function usePortfolioRefresh() {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.portfolioList });
}
