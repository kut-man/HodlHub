import { useQuery } from "@tanstack/react-query";
import type { Transaction } from "@/features/transaction/types";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useTransactionList(portfolioId: number) {
  return useQuery({
    queryKey: queryKeys.transactionList(portfolioId),
    queryFn: () =>
      apiRequest<Transaction[]>(`/transaction?portfolioId=${portfolioId}`, {
        fallbackError: "Failed to fetch transactions",
      }),
  });
}
