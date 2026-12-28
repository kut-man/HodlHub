import { useState } from "react";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { useForm } from "react-hook-form";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { AUTH_EMAIL_RULES } from "@/features/auth/constants";
import { useAuthRegister } from "@/features/auth/hooks/use-auth-register";
import type { AuthRegistrationInput } from "@/features/auth/types";
import { USER_NAME_RULES } from "@/features/user/constants";
import { AuthEmailVerificationForm } from "./auth-email-verification-form";

type AuthRegistrationFormValues = Omit<
  AuthRegistrationInput,
  "recaptchaToken"
> & {
  repeatPassword: string;
};

interface AuthRegistrationFormProps {
  onSuccess: () => void;
}

export function AuthRegistrationForm({ onSuccess }: AuthRegistrationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<AuthRegistrationFormValues>();
  const [recaptchaError, setRecaptchaError] = useState<string | null>(null);
  const [isRecaptchaPending, setIsRecaptchaPending] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();
  const { mutate, isPending, isSuccess, error } = useAuthRegister();

  const handleRegistration = handleSubmit(async (values) => {
    setRecaptchaError(null);
    if (!executeRecaptcha) {
      setRecaptchaError("reCAPTCHA is still loading. Please try again.");
      return;
    }

    try {
      setIsRecaptchaPending(true);
      const recaptchaToken = await executeRecaptcha();
      const { name, email, password } = values;
      mutate({ name, email, password, recaptchaToken });
    } catch {
      setRecaptchaError("reCAPTCHA verification failed. Please try again.");
    } finally {
      setIsRecaptchaPending(false);
    }
  });

  if (isSuccess) {
    return (
      <AuthEmailVerificationForm
        email={getValues("email")}
        password={getValues("password")}
        onSuccess={onSuccess}
      />
    );
  }

  return (
    <form
      onSubmit={handleRegistration}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert message={recaptchaError || error?.message} />

      <FieldGroup className="gap-4">
        <FormField
          {...register("name", USER_NAME_RULES)}
          id="register-name"
          label="Name"
          autoComplete="name"
          placeholder="Your name"
          errorMessage={errors.name?.message}
          autoFocus
        />
        <FormField
          {...register("email", AUTH_EMAIL_RULES)}
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          errorMessage={errors.email?.message}
        />
        <FormField
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
            pattern: {
              value: /^(?=.*\d).*$/,
              message: "Password must include at least one number",
            },
            validate: (value) =>
              new TextEncoder().encode(value).length <= 72 ||
              "Password is too long",
            deps: ["repeatPassword"],
          })}
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters & 1 number"
          errorMessage={errors.password?.message}
        />
        <FormField
          {...register("repeatPassword", {
            required: "Please confirm your password",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
          id="register-repeat-password"
          label="Confirm Password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          errorMessage={errors.repeatPassword?.message}
        />
      </FieldGroup>

      <DialogFooter>
        <FormSubmitButton isPending={isPending || isRecaptchaPending}>
          Create Account
        </FormSubmitButton>
      </DialogFooter>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Protected by reCAPTCHA. Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Terms of Service
        </a>{" "}
        apply.
      </p>
    </form>
  );
}
