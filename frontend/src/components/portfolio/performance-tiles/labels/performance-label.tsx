import { usePortfolioContext } from "@/lib/portfolio-context";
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
  const { showBalances } = usePortfolioContext();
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
