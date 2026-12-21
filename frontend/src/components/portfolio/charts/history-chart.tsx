import { GlobalContext } from "@/lib/portfolio-context";
import { useContext, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import type { ApiResponse } from "@/lib/auth-context";
import { skipToken, useQuery } from "@tanstack/react-query";
import { apiFetch, PORTFOLIO_URL } from "@/lib/api";
import type { ChartTimeIntervals } from "./chart";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { formatChartTimestamp, formatUsd } from "@/lib/format";

type HistoryChartPoint = {
  date: string;
  value: number;
};

export default function HistoryChart({
  interval,
}: {
  interval: ChartTimeIntervals;
}) {
  const { showBalances, portfolio } = useContext(GlobalContext);
  const [yTickSize, setYTickSize] = useState<undefined | "auto">();

  const {
    data: portfolioData,
    isPending,
    isError,
    refetch,
  } = useQuery<ApiResponse<HistoryChartPoint[]>>({
    queryKey: ["historyChart", portfolio?.id, interval],
    queryFn: portfolio?.id
      ? () =>
          apiFetch<ApiResponse<HistoryChartPoint[]>>(
            `${PORTFOLIO_URL}/${portfolio.id}/chart/${interval}`,
            { fallbackError: "Failed to fetch historical chart data" }
          )
      : skipToken,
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
        date: formatChartTimestamp(item.date, interval),
        value: item.value,
      }))
    : [];

  const isPositive =
    chartData.length === 0 ||
    chartData[chartData.length - 1].value >= chartData[0].value;
  const areaChartColor = !showBalances
    ? "var(--muted-foreground)"
    : isPositive
      ? "var(--positive)"
      : "var(--negative)";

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
                    {formatUsd(Number(value), showBalances)}
                  </span>
                </div>
              )}
            />
          }
        />
        <XAxis
          tick={{ className: "text-[11px] tabular-nums" }}
          tickMargin={6}
          tickSize={5}
          minTickGap={40}
          dataKey="date"
          axisLine={false}
          hide={!showBalances}
        />
        <YAxis
          tick={{ className: "text-[11px] tabular-nums" }}
          tickCount={6}
          orientation="right"
          width={yTickSize}
          axisLine={false}
          tickLine={false}
          hide={!showBalances}
          tickFormatter={(value) => formatUsd(Number(value), true)}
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
}
