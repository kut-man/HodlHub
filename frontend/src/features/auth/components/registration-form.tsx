import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { type SubmitHandler, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { RegisterFields } from "@/features/auth/types";
import { registerUser } from "@/features/auth/api";
import VerifyEmail from "./email-verification-form";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { FormErrorAlert } from "@/components/shared/form-error-alert";

export default function Register({ onRegister }: { onRegister: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<RegisterFields>();

  const [recaptchaError, setRecaptchaError] = useState<string | null>(null);
  const [isGettingToken, setIsGettingToken] = useState(false);
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: registerUser,
    onSuccess: () => setShowEmailVerification(true),
  });

  const onSubmit: SubmitHandler<RegisterFields> = async (data) => {
    setRecaptchaError(null);
    if (!executeRecaptcha) {
      setRecaptchaError("reCAPTCHA is still loading. Please try again.");
      return;
    }

    try {
      setIsGettingToken(true);
      const recaptchaToken = await executeRecaptcha();
      const { repeatPassword: _, ...payload } = data;
      void _;
      mutate({ ...payload, recaptchaToken });
    } catch {
      setRecaptchaError("reCAPTCHA verification failed. Please try again.");
    } finally {
      setIsGettingToken(false);
    }
  };

  if (showEmailVerification) {
    return (
      <VerifyEmail
        email={getValues("email")}
        password={getValues("password")}
        onVerify={onRegister}
      />
    );
  }

  const busy = isPending || isGettingToken;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert
        message={recaptchaError || (isError ? error.message : null)}
      />

      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="register-name">Name</FieldLabel>
          <Input
            {...register("name", {
              required: "Name is required",
              minLength: {
                value: 2,
                message: "Name must be at least 2 characters",
              },
            })}
            id="register-name"
            type="text"
            placeholder="Your name"
            aria-invalid={!!errors.name}
            autoFocus
          />
          {errors.name ? <FieldError>{errors.name.message}</FieldError> : null}
        </Field>

        <Field data-invalid={!!errors.email || undefined}>
          <FieldLabel htmlFor="register-email">Email</FieldLabel>
          <Input
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Enter a valid email address",
              },
            })}
            id="register-email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
          />
          {errors.email ? (
            <FieldError>{errors.email.message}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={!!errors.password || undefined}>
          <FieldLabel htmlFor="register-password">Password</FieldLabel>
          <Input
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
            type="password"
            placeholder="At least 8 characters & 1 number"
            aria-invalid={!!errors.password}
          />
          {errors.password ? (
            <FieldError>{errors.password.message}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={!!errors.repeatPassword || undefined}>
          <FieldLabel htmlFor="register-repeat-password">
            Confirm Password
          </FieldLabel>
          <Input
            {...register("repeatPassword", {
              required: "Please confirm your password",
              validate: (val: string) => {
                if (getValues("password") !== val) {
                  return "Passwords do not match";
                }
              },
            })}
            id="register-repeat-password"
            type="password"
            placeholder="Re-enter your password"
            aria-invalid={!!errors.repeatPassword}
          />
          {errors.repeatPassword ? (
            <FieldError>{errors.repeatPassword.message}</FieldError>
          ) : null}
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? <Spinner data-icon="inline-start" /> : null}
          Create Account
        </Button>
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
