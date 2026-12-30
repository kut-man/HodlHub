import { cn } from "cn";
import { Controller, useForm, useWatch } from "react-hook-form";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { Card, CardContent } from "@/components/ui/card";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CoinSelect } from "@/features/coin/components/coin-select";
import { useTransactionSave } from "@/features/transaction/hooks/use-transaction-save";
import type {
  Transaction,
  TransactionFormValues,
  TransactionType,
} from "@/features/transaction/types";
import { formatUsd } from "@/utils/format-usd";
import { TransactionFields } from "./transaction-fields";

const MAX_TRANSACTION_VALUE = 1_000_000_000;

// Plain String() writes tiny numbers as 5e-7, which the fields refuse.
function toFieldValue(value: number) {
  return value.toLocaleString("en-US", {
    useGrouping: false,
    maximumFractionDigits: 9,
  });
}

interface TransactionFormProps {
  type: TransactionType;
  portfolioId: number;
  defaultTicker?: string;
  transaction?: Transaction;
  onSuccess: () => void;
}

export function TransactionForm({
  type,
  portfolioId,
  defaultTicker,
  transaction,
  onSuccess,
}: TransactionFormProps) {
  const {
    control,
    setValue,
    register,
    handleSubmit,
    formState: { errors, isSubmitted },
  } = useForm<TransactionFormValues>({
    defaultValues: transaction
      ? {
          coin: { ticker: transaction.ticker },
          amount: transaction.amount,
          pricePerCoin: transaction.pricePerCoin,
          date: new Date(transaction.date),
        }
      : { date: new Date() },
  });
  const { mutate, isPending, error } = useTransactionSave(transaction?.id);

  const [amount, pricePerCoin] = useWatch({
    control,
    name: ["amount", "pricePerCoin"],
  });
  const totalValue = Number(amount ?? 0) * Number(pricePerCoin ?? 0);
  const isOverLimit = totalValue > MAX_TRANSACTION_VALUE;

  const handleTransaction = handleSubmit(({ coin, date, ...values }) => {
    if (isOverLimit) return;

    mutate(
      {
        ...values,
        portfolioId,
        coin: coin.ticker,
        transactionType: type,
        date: date.toISOString(),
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
      <FormErrorAlert
        message={
          isOverLimit
            ? "Transaction total exceeds the maximum supported limit. Double-check the quantity and price per coin."
            : error?.message
        }
      />

      <FieldGroup className="gap-4">
        <Controller
          control={control}
          name="coin"
          rules={{ required: "Asset is required" }}
          render={({ field, fieldState: { invalid, error } }) => (
            <Field data-invalid={invalid || undefined}>
              <FieldLabel htmlFor="coin">Asset</FieldLabel>
              <CoinSelect
                id="coin"
                defaultTicker={transaction?.ticker ?? defaultTicker}
                isInvalid={invalid}
                isDisabled={Boolean(transaction)}
                onCoinChange={(coin) => {
                  // An edit keeps its coin and the price that was paid.
                  if (transaction) return;
                  field.onChange(coin);
                  setValue(
                    "pricePerCoin",
                    coin.currentPrice ? toFieldValue(coin.currentPrice) : "",
                    { shouldValidate: isSubmitted }
                  );
                }}
              />
              {invalid ? <FieldError>{error?.message}</FieldError> : null}
            </Field>
          )}
        />

        <TransactionFields register={register} errors={errors} />

        <Controller
          control={control}
          name="date"
          rules={{
            validate: (date) => date <= new Date() || "Can't be in the future",
          }}
          render={({ field, fieldState: { error } }) => (
            <DateTimePicker
              value={field.value}
              onValueChange={field.onChange}
              errorMessage={error?.message}
            />
          )}
        />
      </FieldGroup>

      <Card size="sm" className="bg-muted/50 py-3 shadow-none">
        <CardContent className="flex items-center justify-between gap-3 px-4">
          <span className="shrink-0 text-xs font-medium text-muted-foreground">
            Total {type === "buy" ? "Spent" : "Received"}
          </span>
          <span
            className={cn(
              "truncate text-base font-semibold tabular-nums",
              isOverLimit && "text-destructive"
            )}
          >
            {formatUsd(totalValue)}
          </span>
        </CardContent>
      </Card>

      <DialogFooter>
        <FormSubmitButton isPending={isPending}>
          {transaction
            ? "Save Changes"
            : type === "buy"
              ? "Add Buy Transaction"
              : "Add Sell Transaction"}
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
