import { type Coin, CoinSelect } from "@/features/coins/components/coin-select";
import { DateTimePicker } from "./date-time-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useForm, useWatch } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import TransactionCardInputs from "./transaction-fields";
import type TransactionTypes from "@/features/transactions/types";
import { usePortfolioContext } from "@/features/portfolios/context";
import { apiFetch, TRANSACTION_URL } from "@/lib/api-client";
import { toast } from "sonner";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { formatUsd } from "@/utils/format";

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

const MAX_TRANSACTION_VALUE = 1_000_000_000;

export default function TransactionCard({
  type,
  onSuccess,
  defaultSelectedCoinTicker,
}: TransactionCardProps) {
  const {
    control,
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Transaction>();
  const [selectedCoin, setSelectedCoin] = useState<Coin>();
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [validationError, setValidationError] = useState<string | null>(null);
  const { portfolio } = usePortfolioContext();

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (data: Transaction) =>
      apiFetch(TRANSACTION_URL, {
        method: "POST",
        body: JSON.stringify(data),
        fallbackError: "Failed to add transaction",
      }),
    onSuccess: () => {
      toast.success("Transaction added");
      onSuccess();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["historyChart"] });
    },
  });

  const [amount, pricePerCoin] = useWatch({
    control,
    name: ["amount", "pricePerCoin"],
  });
  const totalValue = amount && pricePerCoin ? amount * pricePerCoin : 0;

  const handleAddTransaction = handleSubmit((data) => {
    setValidationError(null);

    if (totalValue > MAX_TRANSACTION_VALUE) {
      setValidationError(
        "Transaction total exceeds the maximum supported limit. Double-check the quantity and price per coin."
      );
      return;
    }

    if (!selectedCoin?.ticker) {
      setValidationError("Please select an asset before submitting.");
      return;
    }

    if (portfolio) {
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
    <form
      onSubmit={handleAddTransaction}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert
        message={validationError || (isError ? error.message : null)}
      />

      <FieldGroup className="gap-4">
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
      </FieldGroup>

      <Card size="sm" className="bg-muted/50 py-3 shadow-none">
        <CardContent className="flex items-center justify-between px-4">
          <span className="text-xs font-medium text-muted-foreground">
            Total {type === "buy" ? "Spent" : "Received"}
          </span>
          <span className="text-base font-semibold tabular-nums">
            {formatUsd(totalValue)}
          </span>
        </CardContent>
      </Card>

      <DialogFooter>
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          {type === "buy" ? "Add Buy Transaction" : "Add Sell Transaction"}
        </Button>
      </DialogFooter>
    </form>
  );
}
