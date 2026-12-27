import { REGEXP_ONLY_DIGITS } from "input-otp";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { useAuthVerifyEmail } from "@/features/auth/hooks/use-auth-verify-email";

interface AuthEmailVerificationFormProps {
  email: string;
  password: string;
  onSuccess: () => void;
}

export function AuthEmailVerificationForm({
  email,
  password,
  onSuccess,
}: AuthEmailVerificationFormProps) {
  const { mutate, isPending, error } = useAuthVerifyEmail();
  const isInvalid = Boolean(error);

  return (
    <div className="flex flex-col gap-5 py-2 text-center">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">Verify your email</h3>
        <p className="text-xs text-muted-foreground">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-foreground">{email}</span>.
        </p>
      </div>

      <div className="flex justify-center">
        <InputOTP
          aria-label="Verification code"
          aria-invalid={isInvalid}
          pattern={REGEXP_ONLY_DIGITS}
          readOnly={isPending}
          onComplete={(code: string) =>
            mutate({ email, password, code }, { onSuccess })
          }
          maxLength={6}
          autoFocus
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} aria-invalid={isInvalid} />
            <InputOTPSlot index={1} aria-invalid={isInvalid} />
            <InputOTPSlot index={2} aria-invalid={isInvalid} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} aria-invalid={isInvalid} />
            <InputOTPSlot index={4} aria-invalid={isInvalid} />
            <InputOTPSlot index={5} aria-invalid={isInvalid} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <FormErrorAlert message={error?.message} />

      {isPending ? (
        <div className="flex justify-center">
          <Spinner className="text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}
