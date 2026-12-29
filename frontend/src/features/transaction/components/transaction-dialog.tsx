import type { ReactElement } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Transaction } from "@/features/transaction/types";
import { TransactionForm } from "./transaction-form";

interface TransactionDialogProps {
  trigger?: ReactElement;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioId: number;
  defaultTicker?: string;
  transaction?: Transaction;
}

export function TransactionDialog({
  trigger,
  open,
  onOpenChange,
  portfolioId,
  defaultTicker,
  transaction,
}: TransactionDialogProps) {
  const formProps = {
    portfolioId,
    defaultTicker,
    transaction,
    onSuccess: () => onOpenChange(false),
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {transaction
              ? "Correct the details to update your portfolio holdings and P&L."
              : "Record a buy or sell to update your portfolio holdings and P&L."}
          </DialogDescription>
        </DialogHeader>
        <Tabs
          defaultValue={transaction?.transactionType ?? "buy"}
          className="min-w-0"
        >
          <TabsList activateOnFocus className="grid w-full grid-cols-2">
            <TabsTrigger value="buy">Buy</TabsTrigger>
            <TabsTrigger value="sell">Sell</TabsTrigger>
          </TabsList>
          <TabsContent value="buy" className="mt-4">
            <TransactionForm type="buy" {...formProps} />
          </TabsContent>
          <TabsContent value="sell" className="mt-4">
            <TransactionForm type="sell" {...formProps} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
