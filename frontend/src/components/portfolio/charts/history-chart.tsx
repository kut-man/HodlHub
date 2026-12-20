import { GlobalContext } from "@/pages/portfolio";
import { useContext, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import type { ApiResponse } from "@/lib/auth-context-provider";
import { useQuery } from "@tanstack/react-query";
import { PORTFOLIO_URL } from "@/lib/api";
import type { ChartTimeIntervals } from "./chart";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";

export function formatTimestamp(
  timestamp: string,
  interval: ChartTimeIntervals
): string {
  const date = new Date(timestamp);
  if (interval.endsWith("m")) {
    return date.toLocaleString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  return `${day} ${month}`;
}

export type HistoryChart = {
  date: string;
  value: number;
};

const HistoryChart = ({ interval }: { interval: ChartTimeIntervals }) => {
  const { privacy, portfolio } = useContext(GlobalContext);
  const [yTickSize, setYTickSize] = useState<undefined | "auto">();

  const {
    data: portfolioData,
    isPending,
    isError,
    refetch,
  } = useQuery<ApiResponse<HistoryChart[]>>({
    queryKey: ["historyChart", portfolio?.id, interval],
    queryFn: async () => {
      if (!portfolio?.id) return;
      const response = await fetch(
        `${PORTFOLIO_URL}/${portfolio.id}/chart/${interval}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      if (!response.ok)
        throw new Error("Failed to fetch historical chart data!");
      return await response.json();
    },
    enabled: !!portfolio,
  });

  if (isPending) {
    return <Skeleton className="h-64 w-full rounded-lg" />;
  }

  if (isError) {
    return (
      <ErrorState
        className="h-64 border-none py-6"
        title="Couldn't load chart history"
        message="Unable to fetch historical valuation data right now."
        onRetry={() => refetch()}
      />
    );
  }

  const chartData = portfolioData?.data
    ? portfolioData.data.map((item) => ({
        date: formatTimestamp(item.date, interval),
        value: item.value,
      }))
    : [];

  const isPositive =
    chartData.length === 0 ||
    chartData[chartData.length - 1].value >= chartData[0].value;
  const areaChartColor = isPositive ? "var(--positive)" : "var(--negative)";

  return (
    <ChartContainer
      config={{
        value: { label: "Total Value", color: areaChartColor },
      }}
      className="aspect-auto h-64 w-full"
    >
      <AreaChart
        data={chartData}
        margin={{
          top: 16,
          right: 0,
          left: 0,
          bottom: 0,
        }}
      >
        <defs>
          <linearGradient id="historyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={areaChartColor} stopOpacity={0.22} />
            <stop offset="100%" stopColor={areaChartColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => (
                <div className="flex flex-1 items-center justify-between gap-4">
                  <span className="text-muted-foreground">Total Value</span>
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
        <XAxis
          tick={{ className: "text-[11px]" }}
          tickMargin={6}
          tickSize={5}
          minTickGap={40}
          dataKey="date"
          axisLine={false}
          hide={!privacy}
        />
        <YAxis
          tick={{ className: "text-[11px] tabular-nums" }}
          tickCount={6}
          orientation="right"
          width={yTickSize}
          axisLine={false}
          tickLine={false}
          hide={!privacy}
          tickFormatter={(value) =>
            value.toLocaleString(undefined, {
              style: "currency",
              currency: "USD",
            })
          }
        />
        <Area
          onAnimationStart={() => setYTickSize("auto")}
          type="monotone"
          dataKey="value"
          stroke={areaChartColor}
          strokeWidth={2}
          fill="url(#historyFill)"
        />
      </AreaChart>
    </ChartContainer>
  );
};

export default HistoryChart;
