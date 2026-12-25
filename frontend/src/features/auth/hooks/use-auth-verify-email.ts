import type { AuthEmailVerificationInput } from "@/features/auth/types";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { apiRequest } from "@/lib/api-request";
import { useAuthLogin } from "./use-auth-login";

export function useAuthVerifyEmail() {
  const { mutateAsync: login } = useAuthLogin();

  return useApiMutation({
    mutationFn: async ({
      email,
      password,
      code,
    }: AuthEmailVerificationInput) => {
      await apiRequest(
        `/auth/verify-email?${new URLSearchParams({ email, code })}`,
        { fallbackError: "Invalid verification code" }
      );
      await login({ email, password });
    },
    successMessage: "Email verified",
  });
}
