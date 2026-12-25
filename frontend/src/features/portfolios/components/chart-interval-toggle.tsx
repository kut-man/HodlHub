import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CHART_INTERVALS } from "@/features/portfolios/constants";
import type { ChartInterval } from "@/features/portfolios/types";

interface ChartIntervalToggleProps {
  value: ChartInterval;
  onValueChange: (value: ChartInterval) => void;
}

export function ChartIntervalToggle({
  value,
  onValueChange,
}: ChartIntervalToggleProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label="Chart time interval"
      value={value}
      onValueChange={(interval) => {
        if (interval) onValueChange(interval as ChartInterval);
      }}
    >
      {CHART_INTERVALS.map((interval) => (
        <ToggleGroupItem key={interval} value={interval} className="text-xs">
          {interval}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
