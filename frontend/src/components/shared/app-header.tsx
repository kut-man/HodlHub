import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  left?: ReactNode;
  right?: ReactNode;
  contained?: boolean;
  className?: string;
}

export function AppHeader({
  left,
  right,
  contained = false,
  className,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur",
        className
      )}
    >
      <div
        className={cn(
          "flex h-14 items-center justify-between gap-4 px-4 sm:px-6",
          contained && "mx-auto max-w-6xl"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {left ?? (
            <Link to="/" aria-label="HodlHub">
              <BrandLogo />
            </Link>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          {right}
        </div>
      </div>
    </header>
  );
}
