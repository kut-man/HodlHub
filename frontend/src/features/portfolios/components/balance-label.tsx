import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { maskValue } from "@/features/portfolios/utils/mask-value";
import { formatUsd } from "@/utils/format-usd";

interface BalanceLabelProps {
  balance: number;
  isMaskable?: boolean;
  className?: string;
}

export function BalanceLabel({
  balance,
  isMaskable = true,
  className,
}: BalanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span className={cn("tabular-nums", className)}>
      {maskValue(formatUsd(balance), isBalanceVisible || !isMaskable)}
    </span>
  );
}
