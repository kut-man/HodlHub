import type { PortfolioInput } from "@/features/portfolio/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioSave(id?: number) {
  return useApiMutation({
    mutationFn: (input: PortfolioInput) =>
      apiRequest(id ? `/portfolio/${id}` : "/portfolio", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(input),
        fallbackError: id
          ? "Failed to update portfolio"
          : "Failed to create portfolio",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: id ? "Portfolio updated" : "Portfolio created",
  });
}
