import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { type SubmitHandler, useForm } from "react-hook-form";
import type { LoginFields } from "../header-types";
import { AlertCircle, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { loginUser } from "./authentication-functions";
import { toast } from "sonner";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>();
  const [loginError, setLoginError] = useState("");

  const onLoginHandler = () => {
    toast.success("Logged in");
    onLogin();
  };

  const { mutate, isPending } = useMutation({
    mutationFn: (data: LoginFields) =>
      loginUser(data, onLoginHandler, setLoginError),
  });

  const onSubmit: SubmitHandler<LoginFields> = (data) => {
    setLoginError("");
    mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {loginError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{loginError}</AlertDescription>
        </Alert>
      ) : null}

      <Field>
        <FieldLabel htmlFor="login-email">Email</FieldLabel>
        <Input
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: "Enter a valid email address",
            },
          })}
          id="login-email"
          type="email"
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          autoFocus
        />
        {errors.email ? <FieldError>{errors.email.message}</FieldError> : null}
      </Field>

      <Field>
        <FieldLabel htmlFor="login-password">Password</FieldLabel>
        <Input
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters",
            },
          })}
          id="login-password"
          type="password"
          aria-invalid={!!errors.password}
        />
        {errors.password ? (
          <FieldError>{errors.password.message}</FieldError>
        ) : null}
      </Field>

      <Button
        data-testid="login-button"
        type="submit"
        disabled={isPending}
        className="w-full"
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : "Log In"}
      </Button>
    </form>
  );
}
