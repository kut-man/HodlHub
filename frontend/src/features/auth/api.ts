import {
  apiFetch,
  LOGIN_URL,
  REGISTER_URL,
  VERIFY_URL,
} from "@/lib/api-client";
import type { LoginFields, RegisterFields, VerifyEmailFields } from "./types";

export const loginUser = (data: LoginFields) =>
  apiFetch(LOGIN_URL, {
    method: "POST",
    body: new URLSearchParams({
      username: data.email,
      password: data.password,
    }),
    fallbackError: "Invalid email or password",
  });

export const registerUser = (data: Omit<RegisterFields, "repeatPassword">) =>
  apiFetch(REGISTER_URL, {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Failed to create account",
  });

export const verifyEmail = async (data: VerifyEmailFields) => {
  await apiFetch(
    `${VERIFY_URL}?email=${encodeURIComponent(data.email)}&code=${encodeURIComponent(data.code)}`,
    {
      method: "GET",
      fallbackError: "Invalid verification code",
    }
  );
  await loginUser({ email: data.email, password: data.password });
};
