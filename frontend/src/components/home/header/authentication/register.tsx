import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { type SubmitHandler, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import type { RegisterFields } from "../header-types";
import { registerUser } from "./authentication-functions";
import VerifyEmail from "./verify-email";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";

export default function Register({ onRegister }: { onRegister: () => void }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    getValues,
  } = useForm<RegisterFields>();

  const [registrationError, setRegistrationError] = useState("");
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const { executeRecaptcha } = useGoogleReCaptcha();

  const { mutate, isPending } = useMutation({
    mutationFn: (data: RegisterFields) => {
      delete (data as { repeatPassword?: string }).repeatPassword;
      return registerUser(
        data,
        () => setShowEmailVerification(true),
        setRegistrationError
      );
    },
  });

  const onSubmit: SubmitHandler<RegisterFields> = async (data) => {
    setRegistrationError("");
    if (!executeRecaptcha) {
      setRegistrationError("reCAPTCHA is still loading. Please try again.");
      return;
    }
    const recaptchaToken = await executeRecaptcha();
    mutate({ ...data, recaptchaToken });
  };

  useEffect(() => {
    document.body.classList.add("pointer-events-auto!");
    return () => {
      document.body.classList.remove("pointer-events-auto");
    };
  }, []);

  if (showEmailVerification) {
    return (
      <VerifyEmail
        email={getValues("email")}
        password={getValues("password")}
        onVerify={onRegister}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {registrationError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{registrationError}</AlertDescription>
        </Alert>
      ) : null}

      <Field>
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

      <Field>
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
        {errors.email ? <FieldError>{errors.email.message}</FieldError> : null}
      </Field>

      <Field>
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
          aria-invalid={!!errors.password}
        />
        {errors.password ? (
          <FieldError>{errors.password.message}</FieldError>
        ) : null}
      </Field>

      <Field>
        <FieldLabel htmlFor="register-repeat-password">
          Confirm Password
        </FieldLabel>
        <Input
          {...register("repeatPassword", {
            required: "Please confirm your password",
            validate: (val: string) => {
              if (watch("password") !== val) {
                return "Passwords do not match";
              }
            },
          })}
          id="register-repeat-password"
          type="password"
          aria-invalid={!!errors.repeatPassword}
        />
        {errors.repeatPassword ? (
          <FieldError>{errors.repeatPassword.message}</FieldError>
        ) : null}
      </Field>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          "Create Account"
        )}
      </Button>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Protected by reCAPTCHA. Google{" "}
        <a
          href="https://policies.google.com/privacy"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Privacy Policy
        </a>{" "}
        and{" "}
        <a
          href="https://policies.google.com/terms"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Terms of Service
        </a>{" "}
        apply.
      </p>
    </form>
  );
}
