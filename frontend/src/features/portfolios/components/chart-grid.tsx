import type { Holding } from "@/features/portfolios/types";
import { ChartCard } from "./chart-card";

interface ChartGridProps {
  holdings: Holding[];
}

export function ChartGrid({ holdings }: ChartGridProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
      <ChartCard
        holdings={holdings}
        defaultView="history"
        className="lg:col-span-2"
      />
      <ChartCard
        holdings={holdings}
        defaultView="allocation"
        className="max-lg:hidden"
      />
    </div>
  );
}
