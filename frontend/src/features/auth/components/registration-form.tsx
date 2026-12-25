import { useState } from "react";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { useForm } from "react-hook-form";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { EMAIL_PATTERN } from "@/features/auth/constants";
import { useRegisterUser } from "@/features/auth/hooks/use-register-user";
import type { RegistrationInput } from "@/features/auth/types";
import { EmailVerificationForm } from "./email-verification-form";

type RegistrationFormValues = Omit<RegistrationInput, "recaptchaToken"> & {
  repeatPassword: string;
};

interface RegistrationFormProps {
  onSuccess: () => void;
}

export function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<RegistrationFormValues>();
  const [recaptchaError, setRecaptchaError] = useState<string | null>(null);
  const [isRecaptchaPending, setIsRecaptchaPending] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();
  const { mutate, isPending, isSuccess, error } = useRegisterUser();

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
      <EmailVerificationForm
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
          {...register("name", {
            required: "Name is required",
            minLength: {
              value: 2,
              message: "Name must be at least 2 characters",
            },
          })}
          id="register-name"
          label="Name"
          type="text"
          placeholder="Your name"
          errorMessage={errors.name?.message}
          autoFocus
        />
        <FormField
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: EMAIL_PATTERN,
              message: "Enter a valid email address",
            },
          })}
          id="register-email"
          label="Email"
          type="email"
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
          })}
          id="register-password"
          label="Password"
          type="password"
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
