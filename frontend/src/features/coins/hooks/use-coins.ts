import { useQuery } from "@tanstack/react-query";
import { fetchCoins } from "@/features/coins/api";
import { queryKeys } from "@/lib/query-keys";

export function useCoins() {
  return useQuery({
    queryKey: queryKeys.coins,
    queryFn: fetchCoins,
    refetchOnWindowFocus: false,
  });
}
