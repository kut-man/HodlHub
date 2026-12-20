import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Uncaught UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
          <div className="flex w-full max-w-md flex-col items-center rounded-xl border border-border bg-card px-6 py-12 text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-negative-subtle text-negative">
              <AlertCircle className="size-5" />
            </div>
            <h1 className="text-base font-semibold tracking-tight">
              Something went wrong
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              An unexpected error interrupted this page. Reload to get back to
              your portfolios.
            </p>
            <Button
              className="mt-6"
              variant="outline"
              onClick={() => window.location.reload()}
            >
              <RefreshCw className="size-4" />
              Reload Page
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
