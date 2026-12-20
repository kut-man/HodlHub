import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TransactionCard from "./transaction-card/transaction-card";
import TransactionTypes from "./transaction-types-enum";
import { type ReactNode, useState } from "react";

export default function AddTransactionDialog({
  label,
  defaultSelectedCoinTicker,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  onClose,
  ...buttonProps
}: {
  label?: ReactNode;
  defaultSelectedCoinTicker?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
} & React.ComponentProps<typeof Button>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isDialogOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = (open: boolean) => {
    if (!isControlled) setUncontrolledOpen(open);
    controlledOnOpenChange?.(open);
    if (!open && onClose) {
      onClose();
    }
  };

  return (
    <Dialog onOpenChange={handleOpenChange} open={isDialogOpen}>
      {!isControlled ? (
        <DialogTrigger asChild>
          <Button type="button" aria-label="Add Transaction" {...buttonProps}>
            {label}
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a buy or sell to update your portfolio holdings and P&amp;L.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="buy">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="buy">Buy</TabsTrigger>
            <TabsTrigger value="sell">Sell</TabsTrigger>
          </TabsList>
          <TabsContent value="buy" className="mt-4">
            <TransactionCard
              defaultSelectedCoinTicker={defaultSelectedCoinTicker}
              onSuccess={() => handleOpenChange(false)}
              type={TransactionTypes.BUY}
            />
          </TabsContent>
          <TabsContent value="sell" className="mt-4">
            <TransactionCard
              defaultSelectedCoinTicker={defaultSelectedCoinTicker}
              onSuccess={() => handleOpenChange(false)}
              type={TransactionTypes.SELL}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
