import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Couldn't load data",
  message = "Something went wrong while contacting the server. Your saved data is safe — try again below.",
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-xl border border-negative/25 bg-card px-6 py-14 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-negative-subtle text-negative">
        <AlertCircle className="size-5" />
      </div>
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button className="mt-5" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" />
          Try Again
        </Button>
      ) : null}
    </div>
  );
}
