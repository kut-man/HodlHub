import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { loginUser } from "@/features/auth/api";
import { queryKeys } from "@/lib/query-keys";

export function useLoginUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: () => {
      toast.success("Logged in");
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
    },
  });
}
