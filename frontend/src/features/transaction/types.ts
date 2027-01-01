import type { Coin } from "@/features/coin/types";

export type TransactionType = "buy" | "sell";

export interface Transaction {
  id: number;
  transactionType: TransactionType;
  ticker: string;
  name: string;
  amount: string;
  /** What the coin was traded with: the ticker of another coin, or USD. */
  currency: string;
  /** In the currency. */
  pricePerCoin: string;
  /** In the currency. */
  total: string;
  /** In USD. */
  value: number;
  date: string;
}

export interface TransactionInput {
  transactionType: TransactionType;
  amount: string;
  coin: string;
  currency: string;
  pricePerCoin: string;
  /** Only if the user entered it, because a price calculated from it is rounded. */
  total?: string;
  portfolioId: number;
  date: string;
}

export interface TransactionFormValues extends Pick<
  TransactionInput,
  "amount" | "pricePerCoin"
> {
  total: string;
  coin: Pick<Coin, "ticker" | "currentPrice">;
  currency: Pick<Coin, "ticker" | "currentPrice">;
  date: Date;
}
