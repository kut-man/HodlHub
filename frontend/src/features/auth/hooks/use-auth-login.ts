import type { AuthLoginInput } from "@/features/auth/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useAuthLogin() {
  return useApiMutation({
    mutationFn: ({ email, password }: AuthLoginInput) =>
      apiRequest("/login", {
        method: "POST",
        body: new URLSearchParams({ username: email, password }),
        fallbackError: "Invalid email or password",
      }),
    invalidatedKey: queryKeys.user,
    successMessage: "Logged in",
  });
}
