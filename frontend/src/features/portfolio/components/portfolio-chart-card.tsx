import { useState } from "react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type {
  PortfolioHistoryInterval,
  PortfolioHolding,
} from "@/features/portfolio/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { PortfolioAllocationChart } from "./portfolio-allocation-chart";
import { PortfolioHistoryChart } from "./portfolio-history-chart";
import { PortfolioHistoryIntervalToggle } from "./portfolio-history-interval-toggle";

const CHART_VIEWS = {
  history: {
    title: "Portfolio History",
    subtitle: "Net worth over selected period",
  },
  allocation: {
    title: "Allocation",
    subtitle: "Breakdown by asset value",
  },
};

type ChartView = keyof typeof CHART_VIEWS;

interface PortfolioChartCardProps {
  defaultView: ChartView;
  holdings: PortfolioHolding[];
  className?: string;
}

export function PortfolioChartCard({
  defaultView,
  holdings,
  className,
}: PortfolioChartCardProps) {
  const [selectedView, setSelectedView] = useState(defaultView);
  const [interval, setSelectedInterval] =
    useState<PortfolioHistoryInterval>("1d");
  const isTwoColumn = useMediaQuery("(min-width: 1024px)");
  const activeView = isTwoColumn ? defaultView : selectedView;

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex flex-col gap-0.5 max-lg:hidden">
          <CardTitle className="text-sm font-semibold">
            {CHART_VIEWS[activeView].title}
          </CardTitle>
          <CardDescription className="text-xs">
            {CHART_VIEWS[activeView].subtitle}
          </CardDescription>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          aria-label="Chart view"
          value={activeView}
          onValueChange={(view) => {
            if (view) setSelectedView(view as ChartView);
          }}
          className="lg:hidden"
        >
          <ToggleGroupItem value="history" className="text-xs">
            {CHART_VIEWS.history.title}
          </ToggleGroupItem>
          <ToggleGroupItem value="allocation" className="text-xs">
            {CHART_VIEWS.allocation.title}
          </ToggleGroupItem>
        </ToggleGroup>

        {activeView === "history" ? (
          <PortfolioHistoryIntervalToggle
            value={interval}
            onValueChange={setSelectedInterval}
          />
        ) : null}
      </CardHeader>

      <CardContent className="pt-2">
        {activeView === "history" ? (
          <PortfolioHistoryChart interval={interval} />
        ) : (
          <PortfolioAllocationChart holdings={holdings} />
        )}
      </CardContent>
    </Card>
  );
}
