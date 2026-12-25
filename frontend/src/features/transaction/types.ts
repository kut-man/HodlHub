export type TransactionType = "buy" | "sell";

export interface TransactionInput {
  transactionType: TransactionType;
  amount: number;
  coin: string;
  pricePerCoin: number;
  portfolioId: number;
  date: string;
}

export type TransactionFormValues = Pick<
  TransactionInput,
  "amount" | "pricePerCoin"
>;
