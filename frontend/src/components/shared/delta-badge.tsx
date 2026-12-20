import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeltaBadgeProps {
  value: number;
  children: React.ReactNode;
  variant?: "pill" | "text";
  showIcon?: boolean;
  className?: string;
}

export function DeltaBadge({
  value,
  children,
  variant = "text",
  showIcon = true,
  className,
}: DeltaBadgeProps) {
  const isNegative = value < 0;
  const Icon = isNegative ? ArrowDownRight : ArrowUpRight;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        isNegative ? "text-negative" : "text-positive",
        variant === "pill" &&
          (isNegative
            ? "rounded-md bg-negative-subtle px-2 py-0.5 text-xs"
            : "rounded-md bg-positive-subtle px-2 py-0.5 text-xs"),
        className
      )}
    >
      {showIcon && value !== 0 ? <Icon className="size-3.5 shrink-0" /> : null}
      {children}
    </span>
  );
}
