import { useQuery } from "@tanstack/react-query";
import type { Coin } from "@/features/coin/types";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useCoinList() {
  return useQuery({
    queryKey: queryKeys.coinList,
    queryFn: () => apiRequest<Coin[]>("/coin"),
    refetchOnWindowFocus: false,
  });
}
