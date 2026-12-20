import type { CellContext, ColumnDef } from "@tanstack/react-table";
import ProfitLossLabel from "../performance-tiles/labels/profit-loss-label";
import BalanceLabel from "../performance-tiles/labels/balance-label";
import PerformanceLabel from "../performance-tiles/labels/performance-label";
import SortableHeaderHOF from "./sort-button";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import type {
  AssetsInfo,
  Coin,
  DataTableFeatures,
} from "./data-table-interfaces";
import AmountLabel from "../performance-tiles/labels/amount-label";
import { AssetActionsCell } from "./asset-actions-cell";

const createChangeColumn = (
  accessorKey: keyof AssetsInfo,
  label: string
): ColumnDef<DataTableFeatures, AssetsInfo> => ({
  accessorKey,
  header: SortableHeaderHOF(label),
  cell: ({ row }: CellContext<DataTableFeatures, AssetsInfo, unknown>) => (
    <div className="flex items-center justify-end">
      <PerformanceLabel
        hidable={false}
        className="text-xs"
        performance={row.getValue(accessorKey)}
      />
    </div>
  ),
});

export const columns: ColumnDef<DataTableFeatures, AssetsInfo>[] = [
  {
    accessorKey: "name",
    header: SortableHeaderHOF("Asset"),
    sortFn: (rowA, rowB) =>
      rowA.original.name.name.localeCompare(rowB.original.name.name),
    meta: {
      left: true,
    },
    cell: ({ row }) => {
      const coin = row.getValue("name") as Coin;
      return (
        <div className="flex items-center gap-2.5">
          <AvatarWithSkeleton
            className="size-7"
            alt={`${coin.name} icon`}
            src={coin.iconURL}
          />
          <div className="flex flex-col leading-tight">
            <span className="font-medium text-foreground">{coin.name}</span>
            <span className="text-xs text-muted-foreground">{coin.ticker}</span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "price",
    header: SortableHeaderHOF("Price"),
    cell: ({ row }) => (
      <div className="text-right font-medium">
        <BalanceLabel hidable={false} balance={row.getValue("price")} />
      </div>
    ),
  },
  createChangeColumn("hourChange", "1h"),
  createChangeColumn("dayChange", "24h"),
  createChangeColumn("weekChange", "7d"),
  {
    accessorKey: "holdings",
    header: SortableHeaderHOF("Holdings"),
    sortFn: (rowA, rowB) =>
      rowA.original.holdings.value - rowB.original.holdings.value,
    cell: ({ row }) => {
      const holdings = row.getValue("holdings") as AssetsInfo["holdings"];
      return (
        <div className="flex flex-col items-end gap-0.5 text-right leading-tight">
          <BalanceLabel className="font-medium" balance={holdings.value} />
          <AmountLabel
            className="text-xs text-muted-foreground"
            amount={holdings.amount}
          />
        </div>
      );
    },
  },
  {
    accessorKey: "averageBuyPrice",
    header: SortableHeaderHOF("Avg Buy"),
    cell: ({ row }) => (
      <div className="text-right text-muted-foreground">
        <BalanceLabel balance={row.getValue("averageBuyPrice")} />
      </div>
    ),
  },
  {
    accessorKey: "profitLoss",
    header: SortableHeaderHOF("Profit / Loss"),
    sortFn: (rowA, rowB) =>
      rowA.original.profitLoss.value - rowB.original.profitLoss.value,
    cell: ({ row }) => {
      const pl = row.getValue("profitLoss") as AssetsInfo["profitLoss"];
      return (
        <div className="flex flex-col items-end gap-0.5 text-right leading-tight">
          <ProfitLossLabel className="font-medium" profitLoss={pl.value} />
          <PerformanceLabel className="text-xs" performance={pl.percent} />
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <AssetActionsCell coin={row.getValue("name") as Coin} />
    ),
  },
];
