import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { formatSignedUsd } from "@/utils/format-signed-usd";
import { maskValue } from "@/utils/mask-value";

interface PortfolioProfitLossLabelProps {
  profitLoss: number;
  isNeutral?: boolean;
  className?: string;
}

export function PortfolioProfitLossLabel({
  profitLoss,
  isNeutral = false,
  className,
}: PortfolioProfitLossLabelProps) {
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
