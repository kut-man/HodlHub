import { useState } from "react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useTransactionDelete } from "@/features/transaction/hooks/use-transaction-delete";
import type { Transaction } from "@/features/transaction/types";

interface TransactionDeleteButtonProps {
  transaction: Transaction;
}

export function TransactionDeleteButton({
  transaction: { id, transactionType, ticker, date },
}: TransactionDeleteButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { mutate, isPending, error, reset } = useTransactionDelete();

  const label = `${ticker} ${transactionType === "buy" ? "purchase" : "sale"} from ${format(date, "PP")}`;

  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) reset();
  };

  return (
    <ConfirmationDialog
      trigger={
        <Button size="icon-sm" variant="ghost" aria-label={`Remove ${label}`}>
          <Trash2 />
        </Button>
      }
      open={isDialogOpen}
      onOpenChange={handleDialogOpenChange}
      title="Remove transaction?"
      description={`The ${label} will be permanently deleted. Your balance and profit will change as if it never happened.`}
      confirmLabel="Remove Transaction"
      isPending={isPending}
      errorMessage={error?.message}
      onConfirm={() =>
        mutate(id, { onSuccess: () => handleDialogOpenChange(false) })
      }
    />
  );
}
