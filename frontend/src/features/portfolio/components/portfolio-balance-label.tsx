import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";

interface PortfolioBalanceLabelProps {
  balance?: number;
  className?: string;
}

export function PortfolioBalanceLabel({
  balance,
  className,
}: PortfolioBalanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span className={cn("tabular-nums", className)}>
      {balance === undefined
        ? "—"
        : maskValue(formatUsd(balance), isBalanceVisible)}
    </span>
  );
}
