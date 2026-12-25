import { ApiRequestError, apiRequest } from "@/lib/api-request";
import type { User } from "./types";

export async function fetchUser(): Promise<User | null> {
  try {
    return await apiRequest<User>("/user");
  } catch (error) {
    if (
      error instanceof ApiRequestError &&
      (error.status === 401 || error.status === 403)
    ) {
      return null;
    }
    throw error;
  }
}

export function updateUser(user: User) {
  return apiRequest("/user", {
    method: "PUT",
    body: JSON.stringify(user),
    fallbackError: "Failed to update profile",
  });
}
