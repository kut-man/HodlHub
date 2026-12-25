import type { ReactNode } from "react";
import { cn } from "cn";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DeltaBadgeProps {
  value: number;
  children: ReactNode;
  variant?: "pill" | "text";
  isMasked?: boolean;
  className?: string;
}

export function DeltaBadge({
  value,
  children,
  variant = "text",
  isMasked = false,
  className,
}: DeltaBadgeProps) {
  const isPositive = value >= 0;
  const Icon = isPositive ? ArrowUpRight : ArrowDownRight;

  if (variant === "pill") {
    return (
      <Badge
        variant="secondary"
        className={cn(
          "gap-1 rounded-md px-2 py-0.5 font-medium tabular-nums",
          isMasked
            ? "bg-muted text-muted-foreground"
            : isPositive
              ? "bg-positive-subtle text-positive"
              : "bg-negative-subtle text-negative",
          className
        )}
      >
        {!isMasked ? <Icon data-icon="inline-start" /> : null}
        {children}
      </Badge>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        isMasked
          ? "text-muted-foreground"
          : isPositive
            ? "text-positive"
            : "text-negative",
        className
      )}
    >
      {!isMasked ? <Icon className="size-3.5 shrink-0" /> : null}
      {children}
    </span>
  );
}
