import type { TransactionInput } from "@/features/transaction/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useTransactionSave(id?: number) {
  return useApiMutation({
    mutationFn: (input: TransactionInput) =>
      apiRequest(id ? `/transaction/${id}` : "/transaction", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(input),
        fallbackError: id
          ? "Failed to update transaction"
          : "Failed to add transaction",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: id ? "Transaction updated" : "Transaction added",
  });
}
