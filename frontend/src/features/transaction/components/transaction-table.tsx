import { type ComponentProps, useMemo } from "react";
import { format } from "date-fns";
import { ReceiptText } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SortableHeader } from "@/components/shared/sortable-header";
import { Badge } from "@/components/ui/badge";
import { CoinLabel } from "@/features/coin/components/coin-label";
import { COIN_USD } from "@/features/coin/constants";
import { useTransactionList } from "@/features/transaction/hooks/use-transaction-list";
import type { Transaction } from "@/features/transaction/types";
import { formatPrice } from "@/utils/format-price";
import { formatQuantity } from "@/utils/format-quantity";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";
import { TransactionActionsMenu } from "./transaction-actions-menu";

type TransactionTableColumn = ComponentProps<
  typeof DataTable<Transaction>
>["columns"][number];

interface TransactionTableProps {
  portfolioId: number;
  isBalanceVisible: boolean;
  loadingRowCount: number;
}

function createColumns({
  portfolioId,
  isBalanceVisible,
}: Omit<TransactionTableProps, "loadingRowCount">): TransactionTableColumn[] {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader label="Asset" column={column} />,
      sortFn: (rowA, rowB) =>
        rowA.original.name.localeCompare(rowB.original.name),
      meta: { isLeftAligned: true },
      cell: ({ row }) => <CoinLabel coin={row.original} />,
    },
    {
      accessorKey: "transactionType",
      header: ({ column }) => <SortableHeader label="Type" column={column} />,
      meta: { isLeftAligned: true },
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.transactionType === "buy" ? "Buy" : "Sell"}
        </Badge>
      ),
    },
    {
      id: "date",
      accessorFn: ({ date }) => new Date(date),
      header: ({ column }) => <SortableHeader label="Date" column={column} />,
      meta: { isLeftAligned: true },
      cell: ({ row }) => (
        <span className="text-muted-foreground tabular-nums">
          {format(row.original.date, "PP, p")}
        </span>
      ),
    },
    {
      id: "pricePerCoin",
      accessorFn: ({ value, amount }) => value / Number(amount),
      header: ({ column }) => <SortableHeader label="Price" column={column} />,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {maskValue(
            formatPrice(
              Number(row.original.pricePerCoin),
              row.original.currency
            ),
            isBalanceVisible
          )}
        </div>
      ),
    },
    {
      id: "amount",
      accessorFn: ({ amount }) => Number(amount),
      header: ({ column }) => (
        <SortableHeader label="Quantity" column={column} />
      ),
      cell: ({ row: { original: transaction } }) => (
        <div className="text-right tabular-nums">
          {maskValue(
            `${formatQuantity(Number(transaction.amount))} ${transaction.ticker}`,
            isBalanceVisible
          )}
        </div>
      ),
    },
    {
      accessorKey: "value",
      header: ({ column }) => <SortableHeader label="Total" column={column} />,
      cell: ({ row: { original: transaction } }) => (
        <div className="text-right font-medium tabular-nums">
          {maskValue(formatUsd(transaction.value), isBalanceVisible)}
          {transaction.currency === COIN_USD.ticker ? null : (
            <div className="text-xs font-normal text-muted-foreground">
              {transaction.transactionType === "buy" ? "Paid" : "Received"}{" "}
              {maskValue(
                formatPrice(
                  Number(transaction.amount) * Number(transaction.pricePerCoin),
                  transaction.currency
                ),
                isBalanceVisible
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <TransactionActionsMenu
          portfolioId={portfolioId}
          transaction={row.original}
        />
      ),
    },
  ];
}

export function TransactionTable({
  portfolioId,
  isBalanceVisible,
  loadingRowCount,
}: TransactionTableProps) {
  const {
    data: transactions,
    error,
    refetch,
  } = useTransactionList(portfolioId);

  const columns = useMemo(
    () => createColumns({ portfolioId, isBalanceVisible }),
    [portfolioId, isBalanceVisible]
  );

  if (error && !transactions) {
    return (
      <ErrorState
        className="border-0"
        title="Couldn't load your transactions"
        error={error}
        onRetry={() => refetch()}
      />
    );
  }

  if (transactions?.length === 0) {
    return (
      <EmptyState
        className="border-0"
        icon={<ReceiptText />}
        title="No transactions yet"
        description="Your buys and sells will appear here."
      />
    );
  }

  return (
    <DataTable
      columns={columns}
      data={transactions}
      loadingRowCount={loadingRowCount}
      getRowId={({ id }) => String(id)}
    />
  );
}
