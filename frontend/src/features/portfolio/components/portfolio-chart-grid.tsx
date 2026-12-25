import type { PortfolioHolding } from "@/features/portfolio/types";
import { PortfolioChartCard } from "./portfolio-chart-card";

interface PortfolioChartGridProps {
  holdings: PortfolioHolding[];
}

export function PortfolioChartGrid({ holdings }: PortfolioChartGridProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
      <PortfolioChartCard
        holdings={holdings}
        defaultView="history"
        className="lg:col-span-2"
      />
      <PortfolioChartCard
        holdings={holdings}
        defaultView="allocation"
        className="max-lg:hidden"
      />
    </div>
  );
}
