import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import type { TransactionFormValues } from "@/features/transaction/types";

const DECIMAL_PATTERN = {
  value: /^0*\d{0,15}(\.\d{0,9})?$/,
  message: "Max 15 digits before and 9 after the decimal point",
};

interface TransactionFieldsProps {
  currency: string;
  register: UseFormRegister<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
}

export function TransactionFields({
  currency,
  register,
  errors,
}: TransactionFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormField
        {...register("amount", {
          required: "Quantity is required",
          validate: (value) => Number(value) > 0 || "Must be greater than 0",
          pattern: DECIMAL_PATTERN,
        })}
        id="amount"
        label="Quantity"
        type="number"
        step="any"
        placeholder="0.00"
        className="tabular-nums"
        errorMessage={errors.amount?.message}
      />
      <FormField
        {...register("pricePerCoin", {
          required: "Price is required",
          // Rewards are free, so 0 is fine.
          validate: (value) => Number(value) >= 0 || "Can't be negative",
          pattern: DECIMAL_PATTERN,
        })}
        id="pricePerCoin"
        label={`Price Per Coin (${currency})`}
        type="number"
        step="any"
        placeholder="0.00"
        className="tabular-nums"
        errorMessage={errors.pricePerCoin?.message}
      />
    </div>
  );
}
