import type { CellContext, ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import ProfitLossLabel from "../performance-tiles/labels/profit-loss-label";
import BalanceLabel from "../performance-tiles/labels/balance-label";
import PerformanceLabel from "../performance-tiles/labels/performance-label";
import SortableHeaderHOF from "./sort-button";
import AddTransactionDialog from "../portfolio-header/add-transaction-dialog";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import type {
  AssetsInfo,
  Coin,
  DataTableFeatures,
} from "./data-table-interfaces";
import RemoveAssetDialog from "./remove-asset-dialog";
import { useState } from "react";
import { Ellipsis, Plus } from "lucide-react";
import AmountLabel from "../performance-tiles/labels/amount-label";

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

function AssetActionsCell({ coin }: { coin: Coin }) {
  const [openPopover, setOpenPopover] = useState(false);

  return (
    <div className="flex justify-end">
      <Popover onOpenChange={setOpenPopover} open={openPopover}>
        <PopoverTrigger asChild>
          <Button
            data-testid="asset-actions-menu-trigger"
            size="icon-sm"
            variant="ghost"
            aria-label={`Actions for ${coin.name}`}
          >
            <Ellipsis className="size-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="flex w-44 flex-col gap-1 p-1">
          <AddTransactionDialog
            label={
              <>
                <Plus className="size-4" />
                Add Transaction
              </>
            }
            className="w-full justify-start"
            variant="ghost"
            defaultSelectedCoinTicker={coin.ticker}
            onClose={() => setOpenPopover(false)}
            size="sm"
          />
          <RemoveAssetDialog
            className="w-full justify-start text-destructive hover:text-destructive"
            variant="ghost"
            assetTicker={coin.ticker}
            onClose={() => setOpenPopover(false)}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const columns: ColumnDef<DataTableFeatures, AssetsInfo>[] = [
  {
    accessorKey: "name",
    header: SortableHeaderHOF("Asset"),
    meta: {
      left: true,
    },
    cell: ({ row }) => {
      const coin = row.getValue("name") as Coin;
      return (
        <div className="flex items-center gap-2.5">
          <AvatarWithSkeleton
            className="size-7 shrink-0"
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
    enableHiding: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <AssetActionsCell coin={row.getValue("name") as Coin} />
    ),
  },
];
