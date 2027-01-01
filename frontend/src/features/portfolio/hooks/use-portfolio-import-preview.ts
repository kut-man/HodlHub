import type { PortfolioImport } from "@/features/portfolio/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";

export function usePortfolioImportPreview() {
  return useApiMutation({
    mutationFn: async (file: File) =>
      apiRequest<PortfolioImport>(
        `/portfolio/import/binance?${new URLSearchParams({ fileName: file.name, preview: "true" })}`,
        {
          method: "POST",
          headers: { "Content-Type": "text/csv" },
          body: await file.text(),
          fallbackError: "Failed to read the file",
        }
      ),
  });
}
