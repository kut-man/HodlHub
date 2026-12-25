export const queryKeys = {
  user: ["user"],
  coins: ["coins"],
  portfolios: ["portfolios"],
  portfolio: (id?: number) => ["portfolios", id],
  portfolioHistories: ["portfolio-histories"],
  portfolioHistory: (id: number | undefined, interval: string) => [
    "portfolio-histories",
    id,
    interval,
  ],
};
