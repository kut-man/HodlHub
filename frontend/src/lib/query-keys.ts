export const queryKeys = {
  user: ["user"],
  coinList: ["coin"],
  coinPrice: (ticker?: string, currency?: string, date?: string) => [
    "coin",
    ticker,
    "price",
    currency,
    date,
  ],
  portfolioList: ["portfolio"],
  portfolio: (id?: number) => ["portfolio", id],
  portfolioHistory: (id: number | undefined, interval: string) => [
    "portfolio",
    id,
    "history",
    interval,
  ],
  transactionList: (portfolioId: number) => [
    "portfolio",
    portfolioId,
    "transactions",
  ],
};
