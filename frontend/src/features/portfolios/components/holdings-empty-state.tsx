import { useState } from "react";
import { Wallet } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { TransactionDialog } from "@/features/transactions/components/transaction-dialog";

interface HoldingsEmptyStateProps {
  portfolioId: number;
}

export function HoldingsEmptyState({ portfolioId }: HoldingsEmptyStateProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <EmptyState
      icon={<Wallet />}
      title="No transactions yet"
      description="Add your first buy or sell transaction to start tracking live balances, allocation, and profit & loss."
      action={
        <TransactionDialog
          trigger={<Button type="button">Add First Transaction</Button>}
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          portfolioId={portfolioId}
        />
      }
    />
  );
}
