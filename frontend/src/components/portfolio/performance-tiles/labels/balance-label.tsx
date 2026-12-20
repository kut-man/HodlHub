import { GlobalContext } from "@/pages/portfolio";
import { useContext } from "react";
import { cn } from "@/lib/utils";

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
  const { privacy } = useContext(GlobalContext);

  const formatted =
    !privacy && hidable
      ? "••••••"
      : balance.toLocaleString(undefined, {
          style: "currency",
          currency: "USD",
        });

  return <span className={cn("tabular-nums", className)}>{formatted}</span>;
}
