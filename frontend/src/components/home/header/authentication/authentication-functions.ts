import { apiFetch, LOGIN_URL, REGISTER_URL, VERIFY_URL } from "@/lib/api";
import type {
  LoginFields,
  RegisterFields,
  VerifyEmailFields,
} from "../header-types";

export const loginUser = (data: LoginFields) =>
  apiFetch(LOGIN_URL, {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Invalid email or password",
  });

export const registerUser = (data: Omit<RegisterFields, "repeatPassword">) =>
  apiFetch(REGISTER_URL, {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Failed to create account",
  });

export const verifyEmail = (data: VerifyEmailFields) =>
  apiFetch(VERIFY_URL, {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Invalid verification code",
  });
