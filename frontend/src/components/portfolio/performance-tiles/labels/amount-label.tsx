import { GlobalContext } from "@/lib/portfolio-context";
import { useContext } from "react";
import { cn } from "cn";
import { PRIVACY_MASK } from "@/lib/format";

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
  const { showBalances } = useContext(GlobalContext);
  const visible = showBalances || !hidable;

  return (
    <span className={cn("tabular-nums", className)}>
      {visible ? amount : PRIVACY_MASK}
    </span>
  );
}
