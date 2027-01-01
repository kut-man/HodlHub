import {
  type QueryKey,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

interface UseApiMutationOptions<Input, Output> {
  mutationFn: (input: Input) => Promise<Output>;
  invalidatedKey?: QueryKey;
  successMessage?: string | ((input: Input) => string);
  onSuccess?: () => void;
}

export function useApiMutation<Input = void, Output = void>({
  mutationFn,
  invalidatedKey,
  successMessage,
  onSuccess,
}: UseApiMutationOptions<Input, Output>) {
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
