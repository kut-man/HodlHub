import { cn } from "cn";
import { Controller, useForm, useWatch } from "react-hook-form";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CoinSelect } from "@/features/coin/components/coin-select";
import { useTransactionCreate } from "@/features/transaction/hooks/use-transaction-create";
import type {
  TransactionFormValues,
  TransactionHolding,
  TransactionType,
} from "@/features/transaction/types";
import { formatQuantity } from "@/utils/format-quantity";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";
import { TransactionFields } from "./transaction-fields";

const MAX_TRANSACTION_VALUE = 1_000_000_000;

interface TransactionFormProps {
  type: TransactionType;
  portfolioId: number;
  defaultTicker?: string;
  holdings?: TransactionHolding[];
  isBalanceVisible?: boolean;
  onSuccess: () => void;
}

export function TransactionForm({
  type,
  portfolioId,
  defaultTicker,
  holdings,
  isBalanceVisible = true,
  onSuccess,
}: TransactionFormProps) {
  const {
    control,
    setValue,
    register,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitted },
  } = useForm<TransactionFormValues>({ defaultValues: { date: new Date() } });
  const { mutate, isPending, error } = useTransactionCreate();

  const [amount, pricePerCoin, coin] = useWatch({
    control,
    name: ["amount", "pricePerCoin", "coin"],
  });
  const totalValue = amount && pricePerCoin ? amount * pricePerCoin : 0;
  const isOverLimit = totalValue > MAX_TRANSACTION_VALUE;

  const findHolding = (ticker?: string) =>
    holdings?.find((holding) => holding.ticker === ticker);
  const selectedHolding = findHolding(coin?.ticker);

  const validateQuantity = (
    quantity: number,
    values: TransactionFormValues
  ) => {
    const holding = findHolding(values.coin?.ticker);
    return (
      !holding || quantity <= holding.quantity || `Not enough ${holding.ticker}`
    );
  };

  const handleTransaction = handleSubmit(({ coin, date, ...values }) => {
    if (isOverLimit) return;

    mutate(
      {
        ...values,
        portfolioId,
        coin: coin.ticker,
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
                defaultTicker={defaultTicker}
                isInvalid={invalid}
                onCoinChange={(coin) => {
                  field.onChange(coin);
                  setValue("pricePerCoin", coin.currentPrice, {
                    shouldValidate: isSubmitted,
                  });
                  if (isSubmitted) trigger("amount");
                }}
              />
              {invalid ? <FieldError>{error?.message}</FieldError> : null}
            </Field>
          )}
        />

        <TransactionFields
          register={register}
          errors={errors}
          validateQuantity={validateQuantity}
          quantityDescription={
            selectedHolding ? (
              <span className="flex items-center justify-between gap-2">
                <span className="truncate tabular-nums">
                  You have{" "}
                  {maskValue(
                    `${formatQuantity(selectedHolding.quantity)} ${selectedHolding.ticker}`,
                    isBalanceVisible
                  )}
                </span>
                {selectedHolding.quantity > 0 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      setValue("amount", selectedHolding.quantity, {
                        shouldValidate: true,
                      })
                    }
                  >
                    Max
                  </Button>
                ) : null}
              </span>
            ) : null
          }
        />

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
          {type === "buy" ? "Add Buy Transaction" : "Add Sell Transaction"}
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
