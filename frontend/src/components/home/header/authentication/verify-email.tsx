import { useMutation } from "@tanstack/react-query";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import type { LoginFields } from "../header-types";
import { verifyEmail } from "./authentication-functions";
import { toast } from "sonner";
import { FormErrorAlert } from "@/components/shared/form-error-alert";

export default function VerifyEmail({
  email,
  password,
  onVerify,
}: LoginFields & {
  onVerify: () => void;
}) {
  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: verifyEmail,
    onSuccess: () => {
      toast.success("Email verified", {
        description: "Your account is active and you have been signed in.",
      });
      onVerify();
    },
  });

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
          pattern={REGEXP_ONLY_DIGITS}
          disabled={isPending}
          onComplete={(code) => {
            mutate({ email, code, password });
          }}
          maxLength={6}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      <FormErrorAlert message={isError ? error.message : null} />

      {isPending ? (
        <div className="flex justify-center">
          <Spinner className="text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}
