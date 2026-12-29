import type { ComponentProps, ReactNode } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface FormFieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: string;
  description?: ReactNode;
  errorMessage?: string;
}

export function FormField({
  id,
  label,
  description,
  errorMessage,
  ...inputProps
}: FormFieldProps) {
  const isInvalid = Boolean(errorMessage);

  return (
    <Field data-invalid={isInvalid || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-invalid={isInvalid} {...inputProps} />
      {description ? (
        <FieldDescription className="text-xs">{description}</FieldDescription>
      ) : null}
      {isInvalid ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  );
}
