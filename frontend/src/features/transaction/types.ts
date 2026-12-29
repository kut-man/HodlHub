import type { Coin } from "@/features/coin/types";

export type TransactionType = "buy" | "sell";

export interface Transaction {
  id: number;
  transactionType: TransactionType;
  ticker: string;
  name: string;
  amount: number;
  pricePerCoin: number;
  date: string;
}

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
  coin: Pick<Coin, "ticker">;
  date: Date;
}
