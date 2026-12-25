import { useMutation } from "@tanstack/react-query";
import { registerUser } from "@/features/auth/api";

export function useRegisterUser() {
  return useMutation({ mutationFn: registerUser });
}
