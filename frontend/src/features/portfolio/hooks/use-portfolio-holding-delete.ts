import type { PortfolioHoldingDeleteInput } from "@/features/portfolio/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioHoldingDelete() {
  return useApiMutation({
    mutationFn: ({ portfolioId, ticker }: PortfolioHoldingDeleteInput) =>
      apiRequest(`/portfolio/${portfolioId}/${ticker}`, {
        method: "DELETE",
        fallbackError: "Failed to remove asset",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: ({ ticker }) => `${ticker} removed from portfolio`,
  });
}
