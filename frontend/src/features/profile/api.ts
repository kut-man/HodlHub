import { apiFetch, USER_URL } from "@/lib/api-client";
import type { Holder } from "@/features/auth/context";

export const editProfileAsync = (data: Holder) =>
  apiFetch(USER_URL, {
    method: "PUT",
    body: JSON.stringify(data),
    fallbackError: "Failed to update profile",
  });
