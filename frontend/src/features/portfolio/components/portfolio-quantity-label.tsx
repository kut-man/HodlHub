import { cn } from "cn";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { maskValue } from "@/utils/mask-value";

interface PortfolioQuantityLabelProps {
  quantity: string;
  className?: string;
}

export function PortfolioQuantityLabel({
  quantity,
  className,
}: PortfolioQuantityLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <span className={cn("tabular-nums", className)}>
      {maskValue(quantity, isBalanceVisible)}
    </span>
  );
}
