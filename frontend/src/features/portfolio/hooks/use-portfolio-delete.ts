import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioDelete() {
  return useApiMutation({
    mutationFn: (id: number) =>
      apiRequest(`/portfolio/${id}`, {
        method: "DELETE",
        fallbackError: "Failed to remove portfolio",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: "Portfolio removed",
  });
}
