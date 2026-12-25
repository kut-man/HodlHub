import { usePortfolioContext } from "@/features/portfolios/context";
import { cn } from "cn";
import { formatUsd } from "@/utils/format";

interface BalanceProps {
  balance: number;
  className?: string;
  hidable?: boolean;
}

export default function BalanceLabel({
  balance,
  className,
  hidable = true,
}: BalanceProps) {
  const { showBalances } = usePortfolioContext();
  const visible = showBalances || !hidable;

  return (
    <span className={cn("tabular-nums", className)}>
      {formatUsd(balance, visible)}
    </span>
  );
}
