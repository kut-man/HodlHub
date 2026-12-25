import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { verifyEmail } from "@/features/auth/api";
import { queryKeys } from "@/lib/query-keys";

export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => {
      toast.success("Email verified", {
        description: "Your account is active and you have been signed in.",
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
    },
  });
}
