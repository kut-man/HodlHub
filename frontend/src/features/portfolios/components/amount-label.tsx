import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { maskValue } from "@/features/portfolios/utils/mask-value";

interface AmountLabelProps {
  amount: string;
  className?: string;
}

export function AmountLabel({ amount, className }: AmountLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span className={cn("tabular-nums", className)}>
      {maskValue(amount, isBalanceVisible)}
    </span>
  );
}
