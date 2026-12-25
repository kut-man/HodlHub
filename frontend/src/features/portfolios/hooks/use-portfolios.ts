import { useQuery } from "@tanstack/react-query";
import { fetchPortfolios } from "@/features/portfolios/api";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolios() {
  return useQuery({
    queryKey: queryKeys.portfolios,
    queryFn: fetchPortfolios,
    refetchOnWindowFocus: false,
  });
}
