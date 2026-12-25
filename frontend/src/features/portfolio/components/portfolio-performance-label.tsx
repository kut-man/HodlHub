import { DeltaBadge } from "@/components/shared/delta-badge";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { formatPercent } from "@/utils/format-percent";
import { maskValue } from "@/utils/mask-value";

interface PortfolioPerformanceLabelProps {
  performance: number;
}

export function PortfolioPerformanceLabel({
  performance,
}: PortfolioPerformanceLabelProps) {
  const { isBalanceVisible } = usePortfolioContext();

  return (
    <DeltaBadge
      value={performance}
      isMasked={!isBalanceVisible}
      className="text-xs"
    >
      {maskValue(formatPercent(performance), isBalanceVisible)}
    </DeltaBadge>
  );
}
