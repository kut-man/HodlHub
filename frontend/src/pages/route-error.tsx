import { FileQuestion } from "lucide-react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { EmptyState } from "@/components/shared/empty-state";
import { CrashFallback } from "@/components/shared/error-state";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";

export default function RouteError() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  if (isNotFound) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <AppHeader>
          <Link to="/" aria-label="HodlHub" className="flex items-center">
            <BrandLogo />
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
              <Button asChild size="sm">
                <Link to="/">Back to Home</Link>
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  return <CrashFallback />;
}
