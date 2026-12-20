import { apiFetch, USER_URL } from "@/lib/api";
import type { Holder } from "@/lib/auth-context";

export const editProfileAsync = (data: Holder) =>
  apiFetch(USER_URL, {
    method: "PUT",
    body: JSON.stringify(data),
    fallbackError: "Failed to update profile",
  });
