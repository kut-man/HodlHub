import type { Coin } from "./types";

/** Not a coin, but people can trade a coin for it. */
export const COIN_USD: Coin = {
  ticker: "USD",
  name: "US Dollar",
  currentPrice: 1,
};
