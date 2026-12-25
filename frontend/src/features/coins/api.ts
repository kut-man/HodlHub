import { apiRequest } from "@/lib/api-request";
import type { Coin } from "./types";

export function fetchCoins() {
  return apiRequest<Coin[]>("/coin", {
    fallbackError: "Couldn't load available coins",
  });
}
