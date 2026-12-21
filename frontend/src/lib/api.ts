const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === "production"
    ? "https://hodlhub-backend.onrender.com"
    : "http://localhost:8080");

export const LOGOUT_URL = `${BASE_URL}/logout`;
export const LOGIN_URL = `${BASE_URL}/login`;
export const REGISTER_URL = `${BASE_URL}/auth/register`;
export const VERIFY_URL = `${BASE_URL}/auth/verify-email`;
export const USER_URL = `${BASE_URL}/user`;
export const PORTFOLIO_URL = `${BASE_URL}/portfolio`;
export const COIN_URL = `${BASE_URL}/coin`;
export const TRANSACTION_URL = `${BASE_URL}/transaction`;

type ApiErrorBody = {
  errors?: Array<{ message?: string }>;
  message?: string;
};

export async function parseApiError(
  response: Response,
  fallback = "Something went wrong. Please try again."
): Promise<string> {
  const body = (await response
    .json()
    .catch(() => null)) as ApiErrorBody | null;
  return body?.errors?.[0]?.message || body?.message || fallback;
}

export async function apiFetch<T = void>(
  url: string,
  options?: RequestInit & { fallbackError?: string }
): Promise<T> {
  const { fallbackError, headers, body, ...rest } = options ?? {};
  const response = await fetch(url, {
    credentials: "include",
    ...rest,
    headers: {
      ...(body && !(body instanceof URLSearchParams)
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    },
    body,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, fallbackError));
  }

  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return (await response.json()) as T;
  }

  return undefined as T;
}
