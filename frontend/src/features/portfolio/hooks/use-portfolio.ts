import { skipToken, useQuery } from "@tanstack/react-query";
import type { Portfolio } from "@/features/portfolio/types";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function usePortfolio(id?: number) {
  return useQuery({
    queryKey: queryKeys.portfolio(id),
    queryFn: id
      ? () =>
          apiRequest<Portfolio>(`/portfolio/${id}`, {
            fallbackError: "Couldn't load portfolio details",
          })
      : skipToken,
  });
}
