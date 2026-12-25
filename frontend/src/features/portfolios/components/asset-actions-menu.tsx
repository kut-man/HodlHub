import { useState } from "react";
import { Ellipsis, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiFetch, PORTFOLIO_URL } from "@/lib/api-client";
import { usePortfolioContext } from "@/features/portfolios/context";
import AddTransactionDialog from "@/features/transactions/components/transaction-dialog";
import { ConfirmDestructiveDialog } from "@/components/shared/confirmation-dialog";
import type { Coin } from "./assets-table-features";

export function AssetActionsCell({ coin }: { coin: Coin }) {
  const { portfolio } = usePortfolioContext();
  const [txOpen, setTxOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            data-testid="asset-actions-menu-trigger"
            size="icon-sm"
            variant="ghost"
            aria-label={`Actions for ${coin.name}`}
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => setTxOpen(true)}>
              <Plus />
              Add Transaction
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setRemoveOpen(true)}
            >
              <Trash2 />
              Remove Asset
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddTransactionDialog
        open={txOpen}
        onOpenChange={setTxOpen}
        defaultSelectedCoinTicker={coin.ticker}
      />

      <ConfirmDestructiveDialog
        open={removeOpen}
        onOpenChange={setRemoveOpen}
        title={`Remove ${coin.ticker}?`}
        description={`All transactions associated with ${coin.ticker} in this portfolio will be permanently deleted.`}
        confirmLabel="Remove Asset"
        successMessage={`${coin.ticker} removed from portfolio`}
        invalidateKeys={[["portfolio"], ["historyChart"]]}
        onConfirm={() => {
          if (!portfolio?.id) {
            return Promise.reject(new Error("No active portfolio selected"));
          }
          return apiFetch(`${PORTFOLIO_URL}/${portfolio.id}/${coin.ticker}`, {
            method: "DELETE",
            fallbackError: "Failed to remove asset",
          });
        }}
      />
    </div>
  );
}
