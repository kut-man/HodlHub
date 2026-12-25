import type { AuthRegistrationInput } from "@/features/auth/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";

export function useAuthRegister() {
  return useApiMutation({
    mutationFn: (input: AuthRegistrationInput) =>
      apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
        fallbackError: "Failed to create account",
      }),
  });
}
