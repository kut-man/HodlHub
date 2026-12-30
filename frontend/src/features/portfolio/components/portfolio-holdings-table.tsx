import type { ComponentProps } from "react";
import { DataTable } from "@/components/shared/data-table";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { SortableHeader } from "@/components/shared/sortable-header";
import { CoinLabel } from "@/features/coin/components/coin-label";
import type { PortfolioHolding } from "@/features/portfolio/types";
import { formatPercent } from "@/utils/format-percent";
import { formatQuantity } from "@/utils/format-quantity";
import { formatUsd } from "@/utils/format-usd";
import { PortfolioBalanceLabel } from "./portfolio-balance-label";
import { PortfolioHoldingActionsMenu } from "./portfolio-holding-actions-menu";
import { PortfolioPerformanceLabel } from "./portfolio-performance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";
import { PortfolioQuantityLabel } from "./portfolio-quantity-label";

type PortfolioHoldingsTableColumn = ComponentProps<
  typeof DataTable<PortfolioHolding>
>["columns"][number];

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
    cell: ({
      row: {
        original: { [accessorKey]: value },
      },
    }) => (
      <div className="flex items-center justify-end">
        {value === undefined ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <DeltaBadge value={value} className="text-xs">
            {formatPercent(value)}
          </DeltaBadge>
        )}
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
    cell: ({ row }) => <CoinLabel coin={row.original} />,
  },
  {
    accessorKey: "currentPrice",
    header: ({ column }) => <SortableHeader label="Price" column={column} />,
    cell: ({
      row: {
        original: { currentPrice },
      },
    }) =>
      currentPrice === undefined ? (
        <div className="text-right text-muted-foreground">No price</div>
      ) : (
        <div className="text-right font-medium tabular-nums">
          {formatUsd(currentPrice)}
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
        {holding.plValue === undefined ||
        holding.plPercentValue === undefined ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <>
            <PortfolioProfitLossLabel
              className="font-medium"
              profitLoss={holding.plValue}
            />
            <PortfolioPerformanceLabel performance={holding.plPercentValue} />
          </>
        )}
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
  const unvaluedTickers = holdings
    .filter(({ totalValue }) => totalValue === undefined)
    .map(({ ticker }) => ticker);

  return (
    <>
      <DataTable
        columns={columns}
        data={holdings}
        getRowId={({ ticker }) => ticker}
      />
      {unvaluedTickers.length ? (
        <p className="border-t border-border px-5 py-3 text-sm text-muted-foreground">
          Not included in your total and profit, because there is no live price:{" "}
          {unvaluedTickers.join(", ")}
        </p>
      ) : null}
    </>
  );
}
