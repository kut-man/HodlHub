import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";

interface PortfolioBalanceLabelProps {
  balance: number;
  isMaskable?: boolean;
  className?: string;
}

export function PortfolioBalanceLabel({
  balance,
  isMaskable = true,
  className,
}: PortfolioBalanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span className={cn("tabular-nums", className)}>
      {maskValue(formatUsd(balance), isBalanceVisible || !isMaskable)}
    </span>
  );
}
