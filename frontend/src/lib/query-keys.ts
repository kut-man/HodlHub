export const queryKeys = {
  user: ["user"],
  coinList: ["coin"],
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
