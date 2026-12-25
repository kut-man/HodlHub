import {
  type QueryKey,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

interface UseApiMutationOptions<Input> {
  mutationFn: (input: Input) => Promise<void>;
  invalidatedKey?: QueryKey;
  successMessage?: string | ((input: Input) => string);
  onSuccess?: () => void;
}

export function useApiMutation<Input = void>({
  mutationFn,
  invalidatedKey,
  successMessage,
  onSuccess,
}: UseApiMutationOptions<Input>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (_, input) => {
      onSuccess?.();
      if (invalidatedKey) {
        queryClient.invalidateQueries({ queryKey: invalidatedKey });
      }
      if (successMessage) {
        toast.success(
          typeof successMessage === "function"
            ? successMessage(input)
            : successMessage
        );
      }
    },
  });
}
