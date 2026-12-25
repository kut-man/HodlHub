import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface FormSubmitButtonProps extends ComponentProps<typeof Button> {
  isPending: boolean;
}

export function FormSubmitButton({
  isPending,
  children,
  ...buttonProps
}: FormSubmitButtonProps) {
  return (
    <Button
      type="submit"
      disabled={isPending}
      className="w-full"
      {...buttonProps}
    >
      {isPending ? <Spinner data-icon="inline-start" /> : null}
      {children}
    </Button>
  );
}
