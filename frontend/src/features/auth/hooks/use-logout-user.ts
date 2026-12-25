import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { logoutUser } from "@/features/auth/api";
import { useAuthContext } from "./use-auth-context";

export function useLogoutUser() {
  const queryClient = useQueryClient();
  const { refetchUser } = useAuthContext();

  return useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.clear();
      refetchUser();
      toast.success("Logged out");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
