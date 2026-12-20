import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DeltaBadgeProps {
  value: number;
  children: ReactNode;
  variant?: "pill" | "text";
  showIcon?: boolean;
  masked?: boolean;
  className?: string;
}

export function DeltaBadge({
  value,
  children,
  variant = "text",
  showIcon = true,
  masked = false,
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
          masked
            ? "bg-muted text-muted-foreground"
            : isPositive
              ? "bg-positive-subtle text-positive"
              : "bg-negative-subtle text-negative",
          className
        )}
      >
        {showIcon && !masked ? <Icon className="size-3.5 shrink-0" /> : null}
        {children}
      </Badge>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        masked
          ? "text-muted-foreground"
          : isPositive
            ? "text-positive"
            : "text-negative",
        className
      )}
    >
      {showIcon && !masked ? <Icon className="size-3.5 shrink-0" /> : null}
      {children}
    </span>
  );
}
