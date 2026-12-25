import { apiRequest } from "@/lib/api-request";
import type {
  EmailVerificationInput,
  LoginInput,
  RegistrationInput,
} from "./types";

export function loginUser({ email, password }: LoginInput) {
  return apiRequest("/login", {
    method: "POST",
    body: new URLSearchParams({ username: email, password }),
    fallbackError: "Invalid email or password",
  });
}

export function logoutUser() {
  return apiRequest("/logout", {
    method: "POST",
    fallbackError: "Failed to log out",
  });
}

export function registerUser(input: RegistrationInput) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
    fallbackError: "Failed to create account",
  });
}

export async function verifyEmail({
  email,
  password,
  code,
}: EmailVerificationInput) {
  await apiRequest(
    `/auth/verify-email?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`,
    { fallbackError: "Invalid verification code" }
  );
  await loginUser({ email, password });
}
