import { GlobalContext } from "@/lib/portfolio-context";
import { useContext } from "react";
import { cn } from "cn";
import { formatSignedUsd } from "@/lib/format";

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
  const { showBalances } = useContext(GlobalContext);

  return (
    <span
      className={cn(
        "tabular-nums",
        !showBalances
          ? "text-muted-foreground"
          : !neutral && (profitLoss < 0 ? "text-negative" : "text-positive"),
        className
      )}
    >
      {formatSignedUsd(profitLoss, showBalances)}
    </span>
  );
}
