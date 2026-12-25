import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateUser } from "@/features/profile/api";
import { queryKeys } from "@/lib/query-keys";

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      toast.success("Profile updated");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
    },
  });
}
