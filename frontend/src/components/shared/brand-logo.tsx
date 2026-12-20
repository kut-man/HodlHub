import { cn } from "@/lib/utils";

interface BrandLogoProps {
  iconOnly?: boolean;
  className?: string;
}

export function BrandLogo({ iconOnly = false, className }: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground"
      >
        H
      </span>
      {!iconOnly ? (
        <span className="truncate text-sm font-semibold tracking-tight text-foreground">
          HodlHub
        </span>
      ) : null}
    </span>
  );
}
