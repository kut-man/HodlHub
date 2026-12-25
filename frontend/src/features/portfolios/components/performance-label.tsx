import { DeltaBadge } from "@/components/shared/delta-badge";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { maskValue } from "@/features/portfolios/utils/mask-value";
import { formatPercent } from "@/utils/format-percent";

interface PerformanceLabelProps {
  performance: number;
  isMaskable?: boolean;
}

export function PerformanceLabel({
  performance,
  isMaskable = true,
}: PerformanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();
  const isVisible = isBalanceVisible || !isMaskable;

  return (
    <DeltaBadge value={performance} isMasked={!isVisible} className="text-xs">
      {maskValue(formatPercent(performance), isVisible)}
    </DeltaBadge>
  );
}
