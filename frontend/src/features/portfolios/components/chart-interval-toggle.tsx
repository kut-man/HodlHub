import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ChartTimeIntervals } from "./chart-card";

const INTERVALS: ChartTimeIntervals[] = ["5m", "1h", "6h", "1d"];

interface TimeIntervalSelectorProps {
  value: ChartTimeIntervals;
  onValueChange: (value: ChartTimeIntervals) => void;
}

export default function TimeIntervalSelector({
  value,
  onValueChange,
}: TimeIntervalSelectorProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label="Chart time interval"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as ChartTimeIntervals);
      }}
    >
      {INTERVALS.map((interval) => (
        <ToggleGroupItem key={interval} value={interval} className="text-xs">
          {interval}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
