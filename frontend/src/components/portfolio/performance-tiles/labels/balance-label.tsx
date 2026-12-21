import { GlobalContext } from "@/lib/portfolio-context";
import { useContext } from "react";
import { cn } from "cn";
import { formatUsd } from "@/lib/format";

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
  const { showBalances } = useContext(GlobalContext);
  const visible = showBalances || !hidable;

  return (
    <span className={cn("tabular-nums", className)}>
      {formatUsd(balance, visible)}
    </span>
  );
}
