import { useEffect, useEffectEvent, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { DateTimePicker } from "@/components/shared/date-time-picker";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CoinSelect } from "@/features/coin/components/coin-select";
import { COIN_USD } from "@/features/coin/constants";
import { useCoinPrice } from "@/features/coin/hooks/use-coin-price";
import { useTransactionSave } from "@/features/transaction/hooks/use-transaction-save";
import type {
  Transaction,
  TransactionFormValues,
  TransactionType,
} from "@/features/transaction/types";
import { TransactionFields } from "./transaction-fields";

const DEFAULT_CURRENCY = "USDT";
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
    getValues,
    setValue,
    register,
    handleSubmit,
    formState: { errors, isSubmitted },
  } = useForm<TransactionFormValues>({
    defaultValues: transaction
      ? {
          coin: { ticker: transaction.ticker },
          currency: { ticker: transaction.currency },
          amount: transaction.amount,
          pricePerCoin: transaction.pricePerCoin,
          total: transaction.total,
          date: new Date(transaction.date),
        }
      : {
          coin: defaultTicker ? { ticker: defaultTicker } : undefined,
          currency: { ticker: DEFAULT_CURRENCY },
          date: new Date(),
        },
  });
  const { mutate, isPending, error } = useTransactionSave(transaction?.id);

  const [coin, currency, total] = useWatch({
    control,
    name: ["coin", "currency", "total"],
  });
  const isOverLimit =
    Number(total ?? 0) * (currency.currentPrice ?? 1) > MAX_TRANSACTION_VALUE;

  // The one the user typed stays, and the other is calculated.
  const [enteredField, setEnteredField] = useState<"pricePerCoin" | "total">();
  // Set when the user picks a date, so that the price is from then and not from now.
  const [priceDate, setPriceDate] = useState<Date>();
  const { data: pastPrice, isFetching: isPriceLoading } = useCoinPrice({
    ticker: coin?.ticker,
    currency: currency.ticker,
    date: priceDate,
  });

  const setCalculated = (name: "pricePerCoin" | "total", value: number) =>
    setValue(name, Number.isFinite(value) ? toFieldValue(value) : "", {
      shouldValidate: isSubmitted,
    });

  const updateTotal = () => {
    const { amount, pricePerCoin } = getValues();
    setCalculated(
      "total",
      amount && pricePerCoin ? Number(amount) * Number(pricePerCoin) : NaN
    );
  };

  const updatePrice = () => {
    const { amount, total } = getValues();
    if (Number(amount) > 0) {
      setCalculated(
        "pricePerCoin",
        total ? Number(total) / Number(amount) : NaN
      );
    }
  };

  const suggestPrice = (price?: number | null) => {
    setCalculated("pricePerCoin", price ?? NaN);
    updateTotal();
  };

  const suggestCurrentPrice = () => {
    setEnteredField(undefined);
    if (priceDate) return;
    const { coin, currency } = getValues();
    suggestPrice(
      coin?.currentPrice && currency.currentPrice
        ? coin.currentPrice / currency.currentPrice
        : null
    );
  };

  const suggestPastPrice = useEffectEvent(() => {
    if (priceDate && !enteredField) suggestPrice(pastPrice);
  });

  useEffect(() => {
    suggestPastPrice();
  }, [priceDate, pastPrice, coin?.ticker, currency.ticker]);

  const handleTransaction = handleSubmit(
    ({ coin, currency, date, total, ...values }) => {
      if (isOverLimit) return;
      const isTotalExact =
        enteredField === "total" ||
        (!enteredField && values.amount === transaction?.amount);

      mutate(
        {
          ...values,
          total: isTotalExact ? total : undefined,
          portfolioId,
          coin: coin.ticker,
          currency: currency.ticker,
          transactionType: type,
          date: date.toISOString(),
        },
        { onSuccess }
      );
    }
  );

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
                ticker={field.value?.ticker}
                isInvalid={invalid}
                isDisabled={Boolean(transaction)}
                onCoinChange={(coin) => {
                  // An edit keeps its coin and the price that was paid.
                  if (transaction) return;
                  field.onChange(coin);
                  if (coin.ticker === getValues("currency").ticker) {
                    setValue("currency", COIN_USD);
                  }
                  suggestCurrentPrice();
                }}
              />
              {invalid ? <FieldError>{error?.message}</FieldError> : null}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="currency"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="currency">
                {type === "buy" ? "Paid With" : "Received In"}
              </FieldLabel>
              <CoinSelect
                id="currency"
                hasUsd
                ticker={field.value.ticker}
                isDisabled={Boolean(transaction)}
                onCoinChange={(coin) => {
                  const isSameCoin = coin.ticker === getValues("coin")?.ticker;
                  if (transaction || isSameCoin) return;
                  field.onChange(coin);
                  suggestCurrentPrice();
                }}
              />
            </Field>
          )}
        />

        <TransactionFields
          currency={currency.ticker}
          totalLabel={type === "buy" ? "Total Spent" : "Total Received"}
          isPriceLoading={isPriceLoading}
          onAmountChange={() =>
            enteredField === "total" ? updatePrice() : updateTotal()
          }
          onPriceChange={() => {
            setEnteredField("pricePerCoin");
            updateTotal();
          }}
          onTotalChange={() => {
            setEnteredField("total");
            updatePrice();
          }}
          register={register}
          errors={errors}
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
              onValueChange={(date) => {
                field.onChange(date);
                if (!transaction && date <= new Date()) setPriceDate(date);
              }}
              errorMessage={error?.message}
            />
          )}
        />
      </FieldGroup>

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
