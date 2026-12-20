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
import type { LoginFields } from "../header-types";
import { useMutation } from "@tanstack/react-query";
import { loginUser } from "./authentication-functions";
import { toast } from "sonner";
import { FormErrorAlert } from "@/components/shared/form-error-alert";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFields>();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: loginUser,
    onSuccess: () => {
      toast.success("Logged in");
      onLogin();
    },
  });

  const onSubmit: SubmitHandler<LoginFields> = (data) => {
    mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FormErrorAlert message={isError ? error.message : null} />

      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.email || undefined}>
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
          {errors.email ? (
            <FieldError>{errors.email.message}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={!!errors.password || undefined}>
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
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
          />
          {errors.password ? (
            <FieldError>{errors.password.message}</FieldError>
          ) : null}
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button
          data-testid="login-button"
          type="submit"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          Log In
        </Button>
      </DialogFooter>
    </form>
  );
}
