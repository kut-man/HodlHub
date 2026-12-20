import { GlobalContext } from "@/pages/portfolio";
import { useContext } from "react";
import { cn } from "@/lib/utils";

interface ProfitLossLabelProps {
  profitLoss: number;
  className?: string;
  neutral?: boolean;
}

export default function ProfitLossLabel({
  profitLoss,
  className,
  neutral = false,
}: ProfitLossLabelProps) {
  const { privacy } = useContext(GlobalContext);
  const isNegative = profitLoss < 0;

  function formatCurrency(): string {
    if (!privacy) return isNegative ? "-••••" : "+••••";

    const absFormatted = Math.abs(profitLoss).toLocaleString(undefined, {
      style: "currency",
      currency: "USD",
    });

    return `${isNegative ? "-" : "+"}${absFormatted}`;
  }

  return (
    <span
      className={cn(
        "tabular-nums",
        !neutral && (isNegative ? "text-negative" : "text-positive"),
        className
      )}
    >
      {formatCurrency()}
    </span>
  );
}
