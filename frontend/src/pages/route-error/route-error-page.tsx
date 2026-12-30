import { FileQuestion } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { CrashFallback } from "@/components/shared/crash-fallback";
import { EmptyState } from "@/components/shared/empty-state";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

export function RouteErrorPage() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  if (isNotFound) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <AppHeader>
          <Link to="/" aria-label="HodlHub" className="flex items-center">
            <BrandLogo className="h-[14px]" />
          </Link>
          <AppHeaderGroup>
            <ThemeToggle />
          </AppHeaderGroup>
        </AppHeader>
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            className="max-w-md"
            icon={<FileQuestion />}
            title="Page not found"
            description="The page you're looking for doesn't exist or may have been moved."
            action={
              <Link to="/" className={buttonVariants({ size: "sm" })}>
                Back to Home
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return <CrashFallback />;
}
