import { useQuery } from "@tanstack/react-query";
import type { User } from "@/features/user/types";
import { ApiRequestError, apiRequest } from "@/lib/api-request";
import { queryKeys } from "@/lib/query-keys";

const LOGGED_OUT_STATUSES = [401, 403];

export function useUser() {
  return useQuery({
    queryKey: queryKeys.user,
    queryFn: () =>
      apiRequest<User>("/user").catch((error: unknown) => {
        const isLoggedOut =
          error instanceof ApiRequestError &&
          LOGGED_OUT_STATUSES.includes(error.status);
        if (isLoggedOut) return null;
        throw error;
      }),
  });
}
