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
import { usePortfolio } from "@/features/portfolio/hooks/use-portfolio";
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
  const { portfolio, isBalanceVisible } = usePortfolioContext();
  const { data: portfolioDetails } = usePortfolio(portfolio?.id);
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
        <DropdownMenuContent align="end" className="w-44">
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
        holdings={portfolioDetails?.holdings}
        isBalanceVisible={isBalanceVisible}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={handleDeleteDialogOpenChange}
        title={`Remove ${ticker}?`}
        description={`All transactions associated with ${ticker} in this portfolio will be permanently deleted.`}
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
