import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { Card, CardContent } from "@/components/ui/card";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { CoinSelect } from "@/features/coin/components/coin-select";
import type { Coin } from "@/features/coin/types";
import { useTransactionCreate } from "@/features/transaction/hooks/use-transaction-create";
import type {
  TransactionFormValues,
  TransactionType,
} from "@/features/transaction/types";
import { formatUsd } from "@/utils/format-usd";
import { TransactionFields } from "./transaction-fields";

const MAX_TRANSACTION_VALUE = 1_000_000_000;

interface TransactionFormProps {
  type: TransactionType;
  portfolioId: number;
  defaultTicker?: string;
  onSuccess: () => void;
}

export function TransactionForm({
  type,
  portfolioId,
  defaultTicker,
  onSuccess,
}: TransactionFormProps) {
  const {
    control,
    setValue,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TransactionFormValues>();
  const [selectedCoin, setSelectedCoin] = useState<Coin>();
  const [date, setDate] = useState(new Date());
  const [dateError, setDateError] = useState<string>();
  const [validationError, setValidationError] = useState<string | null>(null);
  const { mutate, isPending, error } = useTransactionCreate();

  const [amount, pricePerCoin] = useWatch({
    control,
    name: ["amount", "pricePerCoin"],
  });
  const totalValue = amount && pricePerCoin ? amount * pricePerCoin : 0;

  const handleTransaction = handleSubmit((values) => {
    setValidationError(null);

    if (totalValue > MAX_TRANSACTION_VALUE) {
      setValidationError(
        "Transaction total exceeds the maximum supported limit. Double-check the quantity and price per coin."
      );
      return;
    }

    if (!selectedCoin) {
      setValidationError("Please select an asset before submitting.");
      return;
    }

    if (date > new Date()) {
      setDateError("Can't be in the future");
      return;
    }

    mutate(
      {
        ...values,
        portfolioId,
        coin: selectedCoin.ticker,
        transactionType: type,
        date: date.toString(),
      },
      { onSuccess }
    );
  });

  return (
    <form
      onSubmit={handleTransaction}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert message={validationError || error?.message} />

      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="coin">Asset</FieldLabel>
          <CoinSelect
            id="coin"
            defaultTicker={defaultTicker}
            onCoinChange={(coin) => {
              setSelectedCoin(coin);
              setValue("pricePerCoin", coin.currentPrice);
            }}
          />
        </Field>

        <TransactionFields register={register} errors={errors} />

        <DateTimePicker
          value={date}
          onValueChange={(date) => {
            setDate(date);
            setDateError(undefined);
          }}
          errorMessage={dateError}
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
        <FormSubmitButton isPending={isPending}>
          {type === "buy" ? "Add Buy Transaction" : "Add Sell Transaction"}
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
