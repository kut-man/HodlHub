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
import type { TransactionHolding } from "@/features/transaction/types";
import { TransactionForm } from "./transaction-form";

interface TransactionDialogProps {
  trigger?: ReactElement;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  portfolioId: number;
  defaultTicker?: string;
  holdings?: TransactionHolding[];
  isBalanceVisible?: boolean;
}

export function TransactionDialog({
  trigger,
  open,
  onOpenChange,
  portfolioId,
  defaultTicker,
  holdings,
  isBalanceVisible,
}: TransactionDialogProps) {
  const formProps = {
    portfolioId,
    defaultTicker,
    onSuccess: () => onOpenChange(false),
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a buy or sell to update your portfolio holdings and P&amp;L.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="buy" className="min-w-0">
          <TabsList activateOnFocus className="grid w-full grid-cols-2">
            <TabsTrigger value="buy">Buy</TabsTrigger>
            <TabsTrigger value="sell">Sell</TabsTrigger>
          </TabsList>
          <TabsContent value="buy" className="mt-4">
            <TransactionForm type="buy" {...formProps} />
          </TabsContent>
          <TabsContent value="sell" className="mt-4">
            <TransactionForm
              type="sell"
              holdings={holdings}
              isBalanceVisible={isBalanceVisible}
              {...formProps}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
