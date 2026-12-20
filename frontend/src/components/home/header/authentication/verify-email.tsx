import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import type { LoginFields, VerifyEmailFields } from "../header-types";
import { verifyEmail } from "./authentication-functions";
import { toast } from "sonner";
import { AlertCircle, Loader2 } from "lucide-react";

export default function VerifyEmail({
  email,
  password,
  onVerify,
}: LoginFields & {
  onVerify: () => void;
}) {
  const [verificationError, setVerificationError] = useState("");

  const onVerifyEmail = () => {
    toast.success("Email verified", {
      description: "Your account is active and you have been signed in.",
    });
    onVerify();
  };

  const { mutate, isPending } = useMutation({
    mutationFn: (data: VerifyEmailFields) =>
      verifyEmail(data, onVerifyEmail, setVerificationError),
  });

  return (
    <div className="space-y-5 py-2 text-center">
      <div className="space-y-1">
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
            setVerificationError("");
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

      {verificationError ? (
        <Alert variant="destructive" className="text-left">
          <AlertCircle className="size-4" />
          <AlertDescription>{verificationError}</AlertDescription>
        </Alert>
      ) : null}

      {isPending ? (
        <div className="flex justify-center">
          <Loader2 className="size-4 animate-spin text-muted-foreground" />
        </div>
      ) : null}
    </div>
  );
}
