import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

interface UseCoinPriceOptions {
  ticker?: string;
  currency: string;
  /** Without it, nothing is loaded. */
  date?: Date;
}

/** The price at a moment in the past, or null if there was none yet. */
export function useCoinPrice({ ticker, currency, date }: UseCoinPriceOptions) {
  return useQuery({
    queryKey: queryKeys.coinPrice(ticker, currency, date?.toISOString()),
    queryFn: async () => {
      const params = new URLSearchParams({
        currency,
        date: date?.toISOString() ?? "",
      });
      const price = await apiRequest<number | undefined>(
        `/coin/${ticker}/price?${params}`
      );
      return price ?? null;
    },
    enabled: Boolean(ticker && date),
    staleTime: Infinity,
  });
}
