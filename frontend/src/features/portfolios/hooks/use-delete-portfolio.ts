import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deletePortfolio } from "@/features/portfolios/api";
import { queryKeys } from "@/lib/query-keys";

export function useDeletePortfolio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePortfolio,
    onSuccess: () => {
      toast.success("Portfolio removed");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.portfolios });
      queryClient.invalidateQueries({ queryKey: queryKeys.portfolioHistories });
    },
  });
}
