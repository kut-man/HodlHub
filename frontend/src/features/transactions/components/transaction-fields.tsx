import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { Transaction } from "./transaction-form";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

type TransactionCardInputsProps = {
  register: UseFormRegister<Transaction>;
  errors: FieldErrors<Transaction>;
};

export default function TransactionCardInputs({
  register,
  errors,
}: TransactionCardInputsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field data-invalid={!!errors.amount || undefined}>
        <FieldLabel htmlFor="amount">Quantity</FieldLabel>
        <Input
          {...register("amount", {
            required: "Quantity is required",
            validate: (value) => value > 0 || "Must be greater than 0",
            pattern: {
              value: /^(?!0\d)\d{0,9}(\.\d{0,9})?$/,
              message: "Max 9 digits before & after decimal",
            },
          })}
          id="amount"
          type="number"
          step="any"
          placeholder="0.00"
          className="tabular-nums"
          aria-invalid={!!errors.amount}
        />
        {errors.amount ? (
          <FieldError>{errors.amount.message}</FieldError>
        ) : null}
      </Field>

      <Field data-invalid={!!errors.pricePerCoin || undefined}>
        <FieldLabel htmlFor="pricePerCoin">Price Per Coin (USD)</FieldLabel>
        <Input
          {...register("pricePerCoin", {
            required: "Price is required",
            validate: (value) => value > 0 || "Must be greater than 0",
            pattern: {
              value: /^(?!0\d)\d{0,9}(\.\d{0,9})?$/,
              message: "Max 9 digits before & after decimal",
            },
          })}
          id="pricePerCoin"
          type="number"
          step="any"
          placeholder="0.00"
          className="tabular-nums"
          aria-invalid={!!errors.pricePerCoin}
        />
        {errors.pricePerCoin ? (
          <FieldError>{errors.pricePerCoin.message}</FieldError>
        ) : null}
      </Field>
    </div>
  );
}
