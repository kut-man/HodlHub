import { useState } from "react";
import { cn } from "cn";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { PortfolioHolding } from "@/features/portfolio/types";
import { PortfolioAllocationCard } from "./portfolio-allocation-card";
import { PortfolioHistoryCard } from "./portfolio-history-card";

type ChartView = "history" | "allocation";

interface PortfolioChartGridProps {
  holdings: PortfolioHolding[];
}

export function PortfolioChartGrid({ holdings }: PortfolioChartGridProps) {
  const [mobileView, setMobileView] = useState<ChartView>("history");

  const viewToggle = (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      aria-label="Chart view"
      value={mobileView}
      onValueChange={(view) => {
        if (view) setMobileView(view as ChartView);
      }}
      className="lg:hidden"
    >
      <ToggleGroupItem value="history" className="text-xs">
        Portfolio History
      </ToggleGroupItem>
      <ToggleGroupItem value="allocation" className="text-xs">
        Allocation
      </ToggleGroupItem>
    </ToggleGroup>
  );

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
      <PortfolioHistoryCard
        viewToggle={viewToggle}
        className={cn(
          "lg:col-span-2",
          mobileView !== "history" && "max-lg:hidden"
        )}
      />
      <PortfolioAllocationCard
        holdings={holdings}
        viewToggle={viewToggle}
        className={cn(mobileView !== "allocation" && "max-lg:hidden")}
      />
    </div>
  );
}
