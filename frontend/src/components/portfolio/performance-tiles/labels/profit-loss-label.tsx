import { GlobalContext } from "@/lib/portfolio-context";
import { useContext } from "react";
import { cn } from "@/lib/utils";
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
  const { privacy } = useContext(GlobalContext);

  return (
    <span
      className={cn(
        "tabular-nums",
        !privacy
          ? "text-muted-foreground"
          : !neutral && (profitLoss < 0 ? "text-negative" : "text-positive"),
        className
      )}
    >
      {formatSignedUsd(profitLoss, privacy)}
    </span>
  );
}
