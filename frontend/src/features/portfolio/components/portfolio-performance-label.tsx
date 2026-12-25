import { DeltaBadge } from "@/components/shared/delta-badge";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { formatPercent } from "@/utils/format-percent";
import { maskValue } from "@/utils/mask-value";

interface PortfolioPerformanceLabelProps {
  performance: number;
  isMaskable?: boolean;
}

export function PortfolioPerformanceLabel({
  performance,
  isMaskable = true,
}: PortfolioPerformanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();
  const isVisible = isBalanceVisible || !isMaskable;

  return (
    <DeltaBadge value={performance} isMasked={!isVisible} className="text-xs">
      {maskValue(formatPercent(performance), isVisible)}
    </DeltaBadge>
  );
}
