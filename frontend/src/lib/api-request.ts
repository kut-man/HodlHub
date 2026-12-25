const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === "production"
    ? "https://hodlhub-backend.onrender.com"
    : "http://localhost:8080");

interface ApiResponse<T> {
  data: T;
}

interface ApiErrorBody {
  errors?: Array<{ message?: string }>;
  message?: string;
}

type ApiRequestOptions = RequestInit & { fallbackError?: string };

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function parseErrorMessage(response: Response, fallback: string) {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  return body?.errors?.[0]?.message || body?.message || fallback;
}

export async function apiRequest<T = void>(
  path: string,
  {
    fallbackError = "Something went wrong. Please try again.",
    headers,
    body,
    ...options
  }: ApiRequestOptions = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(body && !(body instanceof URLSearchParams)
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    },
    body,
  });

  if (!response.ok) {
    throw new ApiRequestError(
      await parseErrorMessage(response, fallbackError),
      response.status
    );
  }

  if (!response.headers.get("content-type")?.includes("application/json")) {
    return undefined as T;
  }

  const responseBody = (await response.json()) as ApiResponse<T> | null;
  return responseBody?.data as T;
}
