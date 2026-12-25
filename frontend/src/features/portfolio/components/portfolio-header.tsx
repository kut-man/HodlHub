import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import type { PortfolioValueChange } from "@/features/portfolio/types";
import { PortfolioBalanceHeading } from "./portfolio-balance-heading";
import { PortfolioToolbar } from "./portfolio-toolbar";

interface PortfolioHeaderProps {
  totalAmount: number;
  valueChange?: PortfolioValueChange;
  isChartGridVisible?: boolean;
  onChartGridVisibleChange?: (isVisible: boolean) => void;
}

export function PortfolioHeader({
  totalAmount,
  valueChange,
  isChartGridVisible,
  onChartGridVisibleChange,
}: PortfolioHeaderProps) {
  const { portfolio } = usePortfolioContext();

  if (!portfolio) return null;

  return (
    <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <PortfolioBalanceHeading
        portfolio={portfolio}
        totalAmount={totalAmount}
        valueChange={valueChange}
      />
      <PortfolioToolbar
        portfolio={portfolio}
        isChartGridVisible={isChartGridVisible}
        onChartGridVisibleChange={onChartGridVisibleChange}
      />
    </div>
  );
}
