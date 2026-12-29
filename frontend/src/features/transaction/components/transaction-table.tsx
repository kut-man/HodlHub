import { type ComponentProps, useMemo } from "react";
import { format } from "date-fns";
import { ReceiptText } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SortableHeader } from "@/components/shared/sortable-header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CoinLabel } from "@/features/coin/components/coin-label";
import { useTransactionList } from "@/features/transaction/hooks/use-transaction-list";
import type { Transaction } from "@/features/transaction/types";
import { formatQuantity } from "@/utils/format-quantity";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";
import { TransactionDeleteButton } from "./transaction-delete-button";

type TransactionTableColumn = ComponentProps<
  typeof DataTable<Transaction>
>["columns"][number];

function createColumns(isBalanceVisible: boolean): TransactionTableColumn[] {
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
      accessorKey: "pricePerCoin",
      header: ({ column }) => <SortableHeader label="Price" column={column} />,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {maskValue(formatUsd(row.original.pricePerCoin), isBalanceVisible)}
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: ({ column }) => (
        <SortableHeader label="Quantity" column={column} />
      ),
      cell: ({ row: { original: transaction } }) => (
        <div className="text-right tabular-nums">
          {maskValue(
            `${formatQuantity(transaction.amount)} ${transaction.ticker}`,
            isBalanceVisible
          )}
        </div>
      ),
    },
    {
      id: "total",
      accessorFn: ({ amount, pricePerCoin }) => amount * pricePerCoin,
      header: ({ column }) => <SortableHeader label="Total" column={column} />,
      cell: ({ row: { original: transaction } }) => (
        <div className="text-right font-medium tabular-nums">
          {maskValue(
            formatUsd(transaction.amount * transaction.pricePerCoin),
            isBalanceVisible
          )}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <TransactionDeleteButton transaction={row.original} />
        </div>
      ),
    },
  ];
}

interface TransactionTableProps {
  portfolioId: number;
  isBalanceVisible: boolean;
}

export function TransactionTable({
  portfolioId,
  isBalanceVisible,
}: TransactionTableProps) {
  const {
    data: transactions,
    isPending,
    isError,
    refetch,
  } = useTransactionList(portfolioId);

  const columns = useMemo(
    () => createColumns(isBalanceVisible),
    [isBalanceVisible]
  );

  if (isPending) {
    return (
      <div className="flex flex-col gap-7 p-5">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex items-center gap-4">
            <Skeleton className="size-7 rounded-full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        className="border-0"
        title="Couldn't load your transactions"
        onRetry={() => refetch()}
      />
    );
  }

  if (!transactions.length) {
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
      getRowId={({ id }) => String(id)}
    />
  );
}
