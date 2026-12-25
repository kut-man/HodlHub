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
import { ImageAvatar } from "@/components/shared/image-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCoinIcon } from "@/features/coins/utils/get-coin-icon";
import type { Holding } from "@/features/portfolios/types";
import { AmountLabel } from "./amount-label";
import { AssetActionsMenu } from "./asset-actions-menu";
import { BalanceLabel } from "./balance-label";
import { PerformanceLabel } from "./performance-label";
import { ProfitLossLabel } from "./profit-loss-label";
import { SortableHeader } from "./sortable-header";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  columnMeta: metaHelper<{ isLeftAligned?: boolean }>(),
});

type AssetsTableColumn = ColumnDef<typeof features, Holding>;

function createChangeColumn(
  accessorKey:
    | "oneHourChangePercent"
    | "yesterdayChangePercent"
    | "sevenDaysChangePercent",
  label: string
): AssetsTableColumn {
  return {
    accessorKey,
    header: ({ column }) => <SortableHeader label={label} column={column} />,
    cell: ({ row }) => (
      <div className="flex items-center justify-end">
        <PerformanceLabel
          isMaskable={false}
          performance={row.original[accessorKey]}
        />
      </div>
    ),
  };
}

const columns: AssetsTableColumn[] = [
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
      <div className="text-right font-medium">
        <BalanceLabel isMaskable={false} balance={row.original.currentPrice} />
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
        <BalanceLabel className="font-medium" balance={holding.totalValue} />
        <AmountLabel
          className="text-xs text-muted-foreground"
          amount={`${holding.quantity} ${holding.ticker}`}
        />
      </div>
    ),
  },
  {
    accessorKey: "averagePurchasePrice",
    header: ({ column }) => <SortableHeader label="Avg Buy" column={column} />,
    cell: ({ row }) => (
      <div className="text-right text-muted-foreground">
        <BalanceLabel balance={row.original.averagePurchasePrice} />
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
        <ProfitLossLabel className="font-medium" profitLoss={holding.plValue} />
        <PerformanceLabel performance={holding.plPercentValue} />
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => <AssetActionsMenu holding={row.original} />,
  },
];

interface AssetsTableProps {
  holdings: Holding[];
}

export function AssetsTable({ holdings }: AssetsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const table = useTable({
    features,
    data: holdings,
    columns,
    onSortingChange: setSorting,
    state: { sorting },
  });

  return (
    <Card className="w-full gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
        <CardTitle className="text-sm font-semibold">Assets</CardTitle>
        <span className="text-xs text-muted-foreground tabular-nums">
          {holdings.length} {holdings.length === 1 ? "holding" : "holdings"}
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
