import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { maskValue } from "@/features/portfolios/utils/mask-value";
import { formatSignedUsd } from "@/utils/format-signed-usd";

interface ProfitLossLabelProps {
  profitLoss: number;
  isNeutral?: boolean;
  className?: string;
}

export function ProfitLossLabel({
  profitLoss,
  isNeutral = false,
  className,
}: ProfitLossLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span
      className={cn(
        "tabular-nums",
        !isBalanceVisible
          ? "text-muted-foreground"
          : !isNeutral && (profitLoss < 0 ? "text-negative" : "text-positive"),
        className
      )}
    >
      {maskValue(formatSignedUsd(profitLoss), isBalanceVisible)}
    </span>
  );
}
