import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteAsset } from "@/features/portfolios/api";
import { queryKeys } from "@/lib/query-keys";

export function useDeleteAsset() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAsset,
    onSuccess: (_, { ticker }) => {
      toast.success(`${ticker} removed from portfolio`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.portfolios });
      queryClient.invalidateQueries({ queryKey: queryKeys.portfolioHistories });
    },
  });
}
