import { ApiRequestError } from "./api-request";

/** The backend explains its own errors. Without an answer, the connection failed. */
export function getErrorMessage(error?: Error | null) {
  return error instanceof ApiRequestError
    ? error.message
    : "We couldn't load this data. Check your connection and try again.";
}
