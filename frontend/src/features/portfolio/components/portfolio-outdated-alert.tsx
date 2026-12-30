import { format, isToday } from "date-fns";
import { AlertCircle } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/get-error-message";

interface PortfolioOutdatedAlertProps {
  error: Error;
  updatedAt: number;
  onRetry: () => void;
}

export function PortfolioOutdatedAlert({
  error,
  updatedAt,
  onRetry,
}: PortfolioOutdatedAlertProps) {
  return (
    <Alert>
      <AlertCircle />
      <AlertTitle>
        These values are from{" "}
        {format(updatedAt, isToday(updatedAt) ? "p" : "MMM d, p")}
      </AlertTitle>
      <AlertDescription>{getErrorMessage(error)}</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="xs" onClick={onRetry}>
          Try Again
        </Button>
      </AlertAction>
    </Alert>
  );
}
