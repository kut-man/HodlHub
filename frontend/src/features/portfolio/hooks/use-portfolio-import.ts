import type { PortfolioImport } from "@/features/portfolio/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolioImport() {
  return useApiMutation({
    mutationFn: async (file: File) =>
      apiRequest<PortfolioImport>(
        `/portfolio/import/binance?${new URLSearchParams({ fileName: file.name })}`,
        {
          method: "POST",
          headers: { "Content-Type": "text/csv" },
          body: await file.text(),
          fallbackError: "Failed to import the file",
        }
      ),
    invalidatedKey: queryKeys.portfolioList,
    successMessage: "Binance history imported",
  });
}
