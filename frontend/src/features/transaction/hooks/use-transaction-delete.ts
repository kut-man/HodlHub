import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useTransactionDelete() {
  return useApiMutation({
    mutationFn: (id: number) =>
      apiRequest(`/transaction/${id}`, {
        method: "DELETE",
        fallbackError: "Failed to remove transaction",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: "Transaction removed",
  });
}
