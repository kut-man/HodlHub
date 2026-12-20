import { Pie, PieChart } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Holding } from "../portfolio-dialog/portfolio-dialog-interfaces";
import { cryptoAssets } from "../portfolio-header/transaction-card/coin-icon-url";
import { GlobalContext } from "@/pages/portfolio";
import { useContext, useMemo } from "react";

export function AllocationChart({ data }: { data: Holding[] }) {
  const { privacy } = useContext(GlobalContext);

  const chartData = data.map((holding) => ({
    name: holding.name,
    totalValue: holding.totalValue,
    fill: cryptoAssets[holding.ticker]?.color || "var(--chart-2)",
  }));

  const chartConfig = data.reduce((acc: ChartConfig, holding) => {
    acc[holding.name] = {
      label: holding.name,
      color: cryptoAssets[holding.ticker]?.color || "var(--chart-2)",
    };
    return acc;
  }, {} satisfies ChartConfig);

  const legendItems = useMemo(() => {
    const totalValue = data.reduce(
      (sum, holding) => sum + holding.totalValue,
      0
    );

    const sorted = data
      .map((holding) => {
        const percentage =
          totalValue > 0 ? (holding.totalValue / totalValue) * 100 : 0;
        return {
          label: holding.name,
          color: cryptoAssets[holding.ticker]?.color || "var(--chart-2)",
          value: `${percentage.toFixed(1)}%`,
          percentage,
        };
      })
      .sort((a, b) => b.percentage - a.percentage);

    if (sorted.length <= 7) {
      return sorted;
    }

    const top7 = sorted.slice(0, 7);
    const otherPercentage = sorted
      .slice(7)
      .reduce((sum, item) => sum + item.percentage, 0);

    return [
      ...top7,
      {
        label: "Other",
        color: "var(--muted-foreground)",
        value: `${otherPercentage.toFixed(1)}%`,
        percentage: otherPercentage,
      },
    ];
  }, [data]);

  return (
    <div className="flex w-full items-center gap-4">
      <ChartContainer
        config={{
          ...chartConfig,
          Other: { label: "Other", color: "var(--muted-foreground)" },
        }}
        className="aspect-auto h-64 min-w-0 flex-1"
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
                      {privacy
                        ? Number(value).toLocaleString(undefined, {
                            style: "currency",
                            currency: "USD",
                          })
                        : "••••••"}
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

      <ul className="flex w-40 shrink-0 flex-col gap-2.5 text-xs">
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
              {privacy ? item.value : "•••"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
