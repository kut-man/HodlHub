import type { TransactionInput } from "@/features/transaction/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useTransactionCreate() {
  return useApiMutation({
    mutationFn: (input: TransactionInput) =>
      apiRequest("/transaction", {
        method: "POST",
        body: JSON.stringify(input),
        fallbackError: "Failed to add transaction",
      }),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: "Transaction added",
  });
}
