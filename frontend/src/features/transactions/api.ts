import { apiRequest } from "@/lib/api-request";
import type { TransactionInput } from "./types";

export function createTransaction(input: TransactionInput) {
  return apiRequest("/transaction", {
    method: "POST",
    body: JSON.stringify(input),
    fallbackError: "Failed to add transaction",
  });
}
