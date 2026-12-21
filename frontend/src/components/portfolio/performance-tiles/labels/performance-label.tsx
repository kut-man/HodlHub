import { GlobalContext } from "@/lib/portfolio-context";
import { useContext } from "react";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { formatPercent } from "@/lib/format";

interface PerformanceLabelProps {
  performance: number;
  className?: string;
  hidable?: boolean;
  variant?: "pill" | "text";
}

export default function PerformanceLabel({
  performance,
  className,
  hidable = true,
  variant = "text",
}: PerformanceLabelProps) {
  const { showBalances } = useContext(GlobalContext);
  const visible = showBalances || !hidable;

  return (
    <DeltaBadge
      value={performance}
      variant={variant}
      masked={!visible}
      className={className}
    >
      {formatPercent(performance, { visible })}
    </DeltaBadge>
  );
}
