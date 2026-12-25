import type { User } from "@/features/user/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

export function useUserUpdate() {
  return useApiMutation({
    mutationFn: (user: User) =>
      apiRequest("/user", {
        method: "PUT",
        body: JSON.stringify(user),
        fallbackError: "Failed to update profile",
      }),
    invalidatedKey: queryKeys.user,
    successMessage: "Profile updated",
  });
}
