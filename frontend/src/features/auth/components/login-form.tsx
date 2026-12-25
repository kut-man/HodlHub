import { useForm } from "react-hook-form";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { EMAIL_PATTERN } from "@/features/auth/constants";
import { useLoginUser } from "@/features/auth/hooks/use-login-user";
import type { LoginInput } from "@/features/auth/types";

interface LoginFormProps {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>();
  const { mutate, isPending, error } = useLoginUser();

  return (
    <form
      onSubmit={handleSubmit((input) => mutate(input, { onSuccess }))}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert message={error?.message} />

      <FieldGroup className="gap-4">
        <FormField
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: EMAIL_PATTERN,
              message: "Enter a valid email address",
            },
          })}
          id="login-email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          errorMessage={errors.email?.message}
          autoFocus
        />
        <FormField
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters",
            },
          })}
          id="login-password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          errorMessage={errors.password?.message}
        />
      </FieldGroup>

      <DialogFooter>
        <FormSubmitButton data-testid="login-button" isPending={isPending}>
          Log In
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
