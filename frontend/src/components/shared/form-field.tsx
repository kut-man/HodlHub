import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FormFieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  errorMessage?: string;
}

export function FormField({
  id,
  label,
  errorMessage,
  ...inputProps
}: FormFieldProps) {
  const isInvalid = Boolean(errorMessage);

  return (
    <Field data-invalid={isInvalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-invalid={isInvalid} {...inputProps} />
      {isInvalid ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  );
}
