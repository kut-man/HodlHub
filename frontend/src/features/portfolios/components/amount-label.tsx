import { usePortfolioContext } from "@/features/portfolios/context";
import { cn } from "cn";
import { PRIVACY_MASK } from "@/utils/format";

interface AmountProps {
  amount: string;
  className?: string;
  hidable?: boolean;
}

export default function AmountLabel({
  amount,
  className,
  hidable = true,
}: AmountProps) {
  const { showBalances } = usePortfolioContext();
  const visible = showBalances || !hidable;

  return (
    <span className={cn("tabular-nums", className)}>
      {visible ? amount : PRIVACY_MASK}
    </span>
  );
}
