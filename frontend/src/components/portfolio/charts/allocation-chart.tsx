import { Pie, PieChart } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Holding } from "../portfolio-dialog/portfolio-dialog-interfaces";
import { usePortfolioContext } from "@/lib/portfolio-context";
import { useMemo } from "react";
import { formatPercent, formatUsd } from "@/lib/format";

const CHART_PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

export function AllocationChart({ data }: { data: Holding[] }) {
  const { showBalances } = usePortfolioContext();

  const sortedHoldings = useMemo(
    () => [...data].sort((a, b) => b.totalValue - a.totalValue),
    [data]
  );

  const chartData = sortedHoldings.map((holding, index) => ({
    name: holding.name,
    totalValue: holding.totalValue,
    fill: CHART_PALETTE[index % CHART_PALETTE.length],
  }));

  const chartConfig = sortedHoldings.reduce(
    (acc: ChartConfig, holding, index) => {
      acc[holding.name] = {
        label: holding.name,
        color: CHART_PALETTE[index % CHART_PALETTE.length],
      };
      return acc;
    },
    {} satisfies ChartConfig
  );

  const legendItems = useMemo(() => {
    const totalValue = sortedHoldings.reduce(
      (sum, holding) => sum + holding.totalValue,
      0
    );

    const mapped = sortedHoldings.map((holding, index) => {
      const percentage =
        totalValue > 0 ? (holding.totalValue / totalValue) * 100 : 0;
      return {
        label: holding.name,
        color: CHART_PALETTE[index % CHART_PALETTE.length],
        percentage,
      };
    });

    if (mapped.length <= 7) return mapped;

    const top7 = mapped.slice(0, 7);
    const otherPercentage = mapped
      .slice(7)
      .reduce((sum, item) => sum + item.percentage, 0);

    return [
      ...top7,
      {
        label: "Other",
        color: "var(--muted-foreground)",
        percentage: otherPercentage,
      },
    ];
  }, [sortedHoldings]);

  return (
    <div className="flex w-full flex-col items-center gap-4 xl:flex-row">
      <ChartContainer
        config={{
          ...chartConfig,
          Other: { label: "Other", color: "var(--muted-foreground)" },
        }}
        className="aspect-auto h-56 w-full min-w-0 xl:h-64 xl:flex-1"
      >
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                nameKey="name"
                formatter={(value, name) => (
                  <div className="flex flex-1 items-center justify-between gap-4">
                    <span className="text-muted-foreground">{name}</span>
                    <span className="font-medium tabular-nums">
                      {formatUsd(Number(value), showBalances)}
                    </span>
                  </div>
                )}
              />
            }
          />
          <Pie
            data={chartData}
            dataKey="totalValue"
            nameKey="name"
            innerRadius="60%"
            outerRadius="78%"
            strokeWidth={0}
          />
        </PieChart>
      </ChartContainer>

      <ul className="flex w-full shrink-0 flex-col gap-2 text-xs xl:w-36">
        {legendItems.map((item) => (
          <li
            key={item.label}
            className="flex items-center justify-between gap-2"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate font-medium text-foreground">
                {item.label}
              </span>
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {formatPercent(item.percentage, {
                visible: showBalances,
                decimals: 1,
              })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
