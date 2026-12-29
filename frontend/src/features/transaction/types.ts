import type { Coin } from "@/features/coin/types";

export type TransactionType = "buy" | "sell";

export interface TransactionInput {
  transactionType: TransactionType;
  amount: number;
  coin: string;
  pricePerCoin: number;
  portfolioId: number;
  date: string;
}

export interface TransactionFormValues extends Pick<
  TransactionInput,
  "amount" | "pricePerCoin"
> {
  coin: Coin;
  date: Date;
}

export interface TransactionHolding {
  ticker: string;
  quantity: number;
}
