import { useState } from "react";
import { Ellipsis, Plus, Trash2 } from "lucide-react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioHoldingDelete } from "@/features/portfolio/hooks/use-portfolio-holding-delete";
import type { PortfolioHolding } from "@/features/portfolio/types";
import { TransactionDialog } from "@/features/transaction/components/transaction-dialog";

interface PortfolioHoldingActionsMenuProps {
  holding: PortfolioHolding;
}

export function PortfolioHoldingActionsMenu({
  holding: { name, ticker },
}: PortfolioHoldingActionsMenuProps) {
  const { portfolio } = usePortfolioContext();
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutate, isPending, error, reset } = usePortfolioHoldingDelete();

  const handleDeleteDialogOpenChange = (open: boolean) => {
    setIsDeleteDialogOpen(open);
    if (!open) reset();
  };

  if (!portfolio) return null;

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Actions for ${name}`}
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsTransactionDialogOpen(true)}>
              <Plus />
              Add Transaction
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 />
              Remove Asset
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <TransactionDialog
        open={isTransactionDialogOpen}
        onOpenChange={setIsTransactionDialogOpen}
        portfolioId={portfolio.id}
        defaultTicker={ticker}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={handleDeleteDialogOpenChange}
        title={`Remove ${ticker}?`}
        description={`${ticker} will be permanently removed from all transactions in this portfolio. What you traded it with stays as it is.`}
        confirmLabel="Remove Asset"
        isPending={isPending}
        errorMessage={error?.message}
        onConfirm={() =>
          mutate(
            { portfolioId: portfolio.id, ticker },
            { onSuccess: () => handleDeleteDialogOpenChange(false) }
          )
        }
      />
    </div>
  );
}
