import { ErrorState } from "./error-state";

export function CrashFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <ErrorState
        className="max-w-md"
        title="Something went wrong"
        message="An unexpected error interrupted this page. Reload to try again."
        retryLabel="Reload Page"
        onRetry={() => window.location.reload()}
      />
    </div>
  );
}
