import { useForm } from "react-hook-form";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { AUTH_EMAIL_PATTERN } from "@/features/auth/constants";
import { useAuthLogin } from "@/features/auth/hooks/use-auth-login";
import type { AuthLoginInput } from "@/features/auth/types";

interface AuthLoginFormProps {
  onSuccess: () => void;
}

export function AuthLoginForm({ onSuccess }: AuthLoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthLoginInput>();
  const { mutate, isPending, error } = useAuthLogin();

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
              value: AUTH_EMAIL_PATTERN,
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
        <FormSubmitButton
          data-testid="auth-login-form-submit-button"
          isPending={isPending}
        >
          Log In
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
