import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { useAuthContext } from "./use-auth-context";

export function useAuthLogout() {
  const queryClient = useQueryClient();
  const { refetchUser } = useAuthContext();

  return useApiMutation({
    mutationFn: () =>
      apiRequest("/logout", {
        method: "POST",
        fallbackError: "Failed to log out",
      }),
    onSuccess: () => {
      queryClient.clear();
      refetchUser();
    },
    successMessage: "Logged out",
  });
}
