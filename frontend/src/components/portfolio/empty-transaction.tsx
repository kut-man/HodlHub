import { Wallet } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import AddTransactionDialog from "./portfolio-header/add-transaction-dialog";

export default function EmptyTransaction() {
  return (
    <EmptyState
      icon={<Wallet className="size-5" />}
      title="No transactions yet"
      description="Add your first buy or sell transaction to start tracking live balances, allocation, and profit & loss."
      action={<AddTransactionDialog label="Add First Transaction" />}
    />
  );
}
