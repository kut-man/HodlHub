import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createPortfolio, updatePortfolio } from "@/features/portfolios/api";
import type { PortfolioInput } from "@/features/portfolios/types";
import { queryKeys } from "@/lib/query-keys";

export function useSavePortfolio(id?: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: PortfolioInput) =>
      id ? updatePortfolio(id, input) : createPortfolio(input),
    onSuccess: () => {
      toast.success(id ? "Portfolio updated" : "Portfolio created");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.portfolios });
    },
  });
}
