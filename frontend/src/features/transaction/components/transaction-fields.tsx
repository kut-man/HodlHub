import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import type { TransactionFormValues } from "@/features/transaction/types";

const POSITIVE_DECIMAL_RULES = {
  validate: (value: string) => Number(value) > 0 || "Must be greater than 0",
  pattern: {
    value: /^0*\d{0,15}(\.\d{0,9})?$/,
    message: "Max 15 digits before and 9 after the decimal point",
  },
};

interface TransactionFieldsProps {
  register: UseFormRegister<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
}

export function TransactionFields({
  register,
  errors,
}: TransactionFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormField
        {...register("amount", {
          required: "Quantity is required",
          ...POSITIVE_DECIMAL_RULES,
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
          ...POSITIVE_DECIMAL_RULES,
        })}
        id="pricePerCoin"
        label="Price Per Coin (USD)"
        type="number"
        step="any"
        placeholder="0.00"
        className="tabular-nums"
        errorMessage={errors.pricePerCoin?.message}
      />
    </div>
  );
}
