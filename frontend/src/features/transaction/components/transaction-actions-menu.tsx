import { useState } from "react";
import { format } from "date-fns";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";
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
import { useTransactionDelete } from "@/features/transaction/hooks/use-transaction-delete";
import type { Transaction } from "@/features/transaction/types";
import { TransactionDialog } from "./transaction-dialog";

interface TransactionActionsMenuProps {
  portfolioId: number;
  transaction: Transaction;
}

export function TransactionActionsMenu({
  portfolioId,
  transaction,
}: TransactionActionsMenuProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutate, isPending, error, reset } = useTransactionDelete();

  const { id, transactionType, ticker, date } = transaction;
  const label = `${ticker} ${transactionType === "buy" ? "purchase" : "sale"} from ${format(date, "PP")}`;

  const handleDeleteDialogOpenChange = (open: boolean) => {
    setIsDeleteDialogOpen(open);
    if (!open) reset();
  };

  return (
    <div className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Actions for ${label}`}
            />
          }
        >
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
              <Pencil />
              Edit Transaction
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 />
              Remove Transaction
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <TransactionDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        portfolioId={portfolioId}
        transaction={transaction}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={handleDeleteDialogOpenChange}
        title="Remove transaction?"
        description={`The ${label} will be permanently deleted. Your balance and profit will change as if it never happened.`}
        confirmLabel="Remove Transaction"
        isPending={isPending}
        errorMessage={error?.message}
        onConfirm={() =>
          mutate(id, { onSuccess: () => handleDeleteDialogOpenChange(false) })
        }
      />
    </div>
  );
}
