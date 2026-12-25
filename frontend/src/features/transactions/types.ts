const TransactionTypes = {
  SELL: "sell",
  BUY: "buy",
} as const;

type TransactionTypes =
  (typeof TransactionTypes)[keyof typeof TransactionTypes];

export default TransactionTypes;
