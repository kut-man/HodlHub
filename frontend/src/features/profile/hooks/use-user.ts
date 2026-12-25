import { useQuery } from "@tanstack/react-query";
import { fetchUser } from "@/features/profile/api";
import { queryKeys } from "@/lib/query-keys";

export function useUser() {
  return useQuery({ queryKey: queryKeys.user, queryFn: fetchUser });
}
