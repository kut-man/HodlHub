import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "@/components/shared/error-state";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Unhandled UI error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
          <ErrorState
            className="max-w-md"
            title="Something went wrong"
            message="An unexpected error interrupted this page. Reload to get back to your portfolio."
            retryLabel="Reload Page"
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    }

    return this.props.children;
  }
}
