import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { PORTFOLIO_HISTORY_INTERVALS } from "@/features/portfolio/constants";
import type { PortfolioHistoryInterval } from "@/features/portfolio/types";

interface PortfolioHistoryIntervalToggleProps {
  value: PortfolioHistoryInterval;
  onValueChange: (value: PortfolioHistoryInterval) => void;
}

export function PortfolioHistoryIntervalToggle({
  value,
  onValueChange,
}: PortfolioHistoryIntervalToggleProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label="Chart time interval"
      value={value}
      onValueChange={(interval) => {
        if (interval) onValueChange(interval as PortfolioHistoryInterval);
      }}
    >
      {PORTFOLIO_HISTORY_INTERVALS.map((interval) => (
        <ToggleGroupItem key={interval} value={interval} className="text-xs">
          {interval}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
