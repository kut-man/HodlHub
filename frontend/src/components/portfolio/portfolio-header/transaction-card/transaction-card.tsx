import { type Coin, CoinSelect } from "./coin-select";
import { DateTimePicker } from "./time-picker/date-time-picker";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldLabel } from "@/components/ui/field";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { useContext, useState } from "react";
import TransactionCardInputs from "./transaction-card-inputs";
import TransactionTypes from "../transaction-types-enum";
import { GlobalContext } from "@/pages/portfolio";
import { TRANSACTION_URL } from "@/lib/api";
import { toast } from "sonner";
import type { ErrorResponse } from "@/components/home/header/header-types.ts";

type TransactionCardProps = {
  type: TransactionTypes;
  onSuccess: () => void;
  defaultSelectedCoinTicker?: string;
};

export type Transaction = {
  transactionType: TransactionTypes;
  amount: number;
  coin: string;
  pricePerCoin: number;
  portfolioId: number;
  date: string;
};

const MAX_TRANSACTION_VALUE = 1000000000;

const addTransaction = async (data: Transaction) => {
  const response = await fetch(TRANSACTION_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const { message }: ErrorResponse = await response.json();
    throw Error(message || "Failed to add transaction");
  }
};

export default function TransactionCard({
  type,
  onSuccess,
  defaultSelectedCoinTicker,
}: TransactionCardProps) {
  const {
    watch,
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Transaction>();
  const [selectedCoin, setSelectedCoin] = useState<Coin>();
  const [selectedTime, setSelectedTime] = useState(new Date());
  const { portfolio } = useContext(GlobalContext);

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (data: Transaction) => addTransaction(data),
    onSuccess: () => {
      toast.success("Transaction added");
      onSuccess();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["historyChart"] });
    },
  });

  const calculateTotalValue = () => {
    const amount = watch("amount");
    const pricePerCoin = watch("pricePerCoin");
    return amount && pricePerCoin ? amount * pricePerCoin : 0;
  };

  const handleAddTransaction = handleSubmit((data) => {
    const totalValue = calculateTotalValue();

    if (totalValue > MAX_TRANSACTION_VALUE) {
      toast.error("Amount exceeds maximum limit", {
        description:
          "Double-check the quantity and price per coin before saving.",
      });
      return;
    }

    if (selectedCoin?.ticker && portfolio) {
      mutate({
        ...data,
        portfolioId: portfolio.id,
        coin: selectedCoin.ticker,
        transactionType: type,
        date: selectedTime.toString(),
      });
    }
  });

  return (
    <form onSubmit={handleAddTransaction} className="space-y-4">
      {isError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      <Field>
        <FieldLabel>Asset</FieldLabel>
        <CoinSelect
          defaultSelectedCoinTicker={defaultSelectedCoinTicker}
          onSelectedChange={(coin) => {
            setSelectedCoin(coin);
            setValue("pricePerCoin", coin.currentPrice);
          }}
        />
      </Field>

      <TransactionCardInputs register={register} errors={errors} />

      <DateTimePicker
        date={selectedTime}
        setDate={(date) => {
          if (date) setSelectedTime(date);
        }}
      />

      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/50 px-4 py-3">
        <span className="text-xs font-medium text-muted-foreground">
          Total {type === "buy" ? "Spent" : "Received"}
        </span>
        <span className="text-base font-semibold tabular-nums">
          {calculateTotalValue().toLocaleString(undefined, {
            style: "currency",
            currency: "USD",
          })}
        </span>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : type === "buy" ? (
          "Add Buy Transaction"
        ) : (
          "Add Sell Transaction"
        )}
      </Button>
    </form>
  );
}
