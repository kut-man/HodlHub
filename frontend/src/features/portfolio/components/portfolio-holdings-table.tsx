import { useState } from "react";
import {
  type ColumnDef,
  createSortedRowModel,
  flexRender,
  metaHelper,
  rowSortingFeature,
  sortFns,
  type SortingState,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { SortableHeader } from "@/components/shared/sortable-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";
import type { PortfolioHolding } from "@/features/portfolio/types";
import { formatPercent } from "@/utils/format-percent";
import { formatQuantity } from "@/utils/format-quantity";
import { formatUsd } from "@/utils/format-usd";
import { PortfolioBalanceLabel } from "./portfolio-balance-label";
import { PortfolioHoldingActionsMenu } from "./portfolio-holding-actions-menu";
import { PortfolioPerformanceLabel } from "./portfolio-performance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";
import { PortfolioQuantityLabel } from "./portfolio-quantity-label";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  columnMeta: metaHelper<{ isLeftAligned?: boolean }>(),
});

type PortfolioHoldingsTableColumn = ColumnDef<
  typeof features,
  PortfolioHolding
>;

function createChangeColumn(
  accessorKey:
    | "oneHourChangePercent"
    | "yesterdayChangePercent"
    | "sevenDaysChangePercent",
  label: string
): PortfolioHoldingsTableColumn {
  return {
    accessorKey,
    header: ({ column }) => <SortableHeader label={label} column={column} />,
    cell: ({ row }) => (
      <div className="flex items-center justify-end">
        <DeltaBadge value={row.original[accessorKey]} className="text-xs">
          {formatPercent(row.original[accessorKey])}
        </DeltaBadge>
      </div>
    ),
  };
}

const columns: PortfolioHoldingsTableColumn[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <SortableHeader label="Asset" column={column} />,
    sortFn: (rowA, rowB) =>
      rowA.original.name.localeCompare(rowB.original.name),
    meta: { isLeftAligned: true },
    cell: ({ row: { original: holding } }) => (
      <div className="flex items-center gap-2.5">
        <ImageAvatar
          className="size-7"
          alt={`${holding.name} icon`}
          src={getCoinIcon(holding.ticker)}
        />
        <div className="flex flex-col leading-tight">
          <span className="font-medium text-foreground">{holding.name}</span>
          <span className="text-xs text-muted-foreground">
            {holding.ticker}
          </span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "currentPrice",
    header: ({ column }) => <SortableHeader label="Price" column={column} />,
    cell: ({ row }) => (
      <div className="text-right font-medium tabular-nums">
        {formatUsd(row.original.currentPrice)}
      </div>
    ),
  },
  createChangeColumn("oneHourChangePercent", "1h"),
  createChangeColumn("yesterdayChangePercent", "24h"),
  createChangeColumn("sevenDaysChangePercent", "7d"),
  {
    accessorKey: "totalValue",
    header: ({ column }) => <SortableHeader label="Holdings" column={column} />,
    cell: ({ row: { original: holding } }) => (
      <div className="flex flex-col items-end gap-0.5 text-right leading-tight">
        <PortfolioBalanceLabel
          className="font-medium"
          balance={holding.totalValue}
        />
        <PortfolioQuantityLabel
          className="text-xs text-muted-foreground"
          quantity={`${formatQuantity(holding.quantity)} ${holding.ticker}`}
        />
      </div>
    ),
  },
  {
    accessorKey: "averagePurchasePrice",
    header: ({ column }) => <SortableHeader label="Avg Buy" column={column} />,
    cell: ({ row }) => (
      <div className="text-right text-muted-foreground">
        {row.original.quantity === 0 ? (
          "—"
        ) : (
          <PortfolioBalanceLabel balance={row.original.averagePurchasePrice} />
        )}
      </div>
    ),
  },
  {
    accessorKey: "plValue",
    header: ({ column }) => (
      <SortableHeader label="Profit / Loss" column={column} />
    ),
    cell: ({ row: { original: holding } }) => (
      <div className="flex flex-col items-end gap-0.5 text-right leading-tight">
        <PortfolioProfitLossLabel
          className="font-medium"
          profitLoss={holding.plValue}
        />
        <PortfolioPerformanceLabel performance={holding.plPercentValue} />
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <PortfolioHoldingActionsMenu holding={row.original} />,
  },
];

interface PortfolioHoldingsTableProps {
  holdings: PortfolioHolding[];
}

export function PortfolioHoldingsTable({
  holdings,
}: PortfolioHoldingsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useTable({
    features,
    data: holdings,
    columns,
    onSortingChange: setSorting,
    state: { sorting },
  });

  const heldCount = holdings.filter(({ quantity }) => quantity !== 0).length;

  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
        <CardTitle className="text-sm font-semibold">Assets</CardTitle>
        <span className="text-xs text-muted-foreground tabular-nums">
          {heldCount} {heldCount === 1 ? "holding" : "holdings"}
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={
                      header.column.columnDef.meta?.isLeftAligned
                        ? "pl-5 text-left"
                        : "text-right last:pr-5"
                    }
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className="py-3.5 first:pl-5 last:pr-5"
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
