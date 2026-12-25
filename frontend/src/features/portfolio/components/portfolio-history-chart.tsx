import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ErrorState } from "@/components/shared/error-state";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioHistory } from "@/features/portfolio/hooks/use-portfolio-history";
import type { PortfolioHistoryInterval } from "@/features/portfolio/types";
import { formatUsd } from "@/utils/format-usd";
import { maskValue } from "@/utils/mask-value";

function formatTimestamp(
  timestamp: string,
  interval: PortfolioHistoryInterval
) {
  const date = new Date(timestamp);
  if (interval === "5m") {
    return date.toLocaleString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

interface PortfolioHistoryChartProps {
  interval: PortfolioHistoryInterval;
}

export function PortfolioHistoryChart({
  interval,
}: PortfolioHistoryChartProps) {
  const { portfolio, isBalanceVisible } = usePortfolioContext();
  const { data, isPending, isError, refetch } = usePortfolioHistory(
    portfolio?.id,
    interval
  );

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

  const chartData = (data ?? []).map(({ date, value }) => ({
    date: formatTimestamp(date, interval),
    value,
  }));

  const isPositive =
    chartData.length === 0 ||
    chartData[chartData.length - 1].value >= chartData[0].value;
  const chartColor = !isBalanceVisible
    ? "var(--muted-foreground)"
    : isPositive
      ? "var(--positive)"
      : "var(--negative)";

  return (
    <ChartContainer
      config={{
        value: { label: "Total Value", color: chartColor },
      }}
      className="aspect-auto h-64 w-full animate-in duration-200 fade-in-0"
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
            <stop offset="0%" stopColor={chartColor} stopOpacity={0.22} />
            <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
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
                    {maskValue(formatUsd(value), isBalanceVisible)}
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
          hide={!isBalanceVisible}
        />
        <YAxis
          tick={{ className: "text-[11px] tabular-nums" }}
          tickCount={6}
          orientation="right"
          width="auto"
          axisLine={false}
          tickLine={false}
          hide={!isBalanceVisible}
          tickFormatter={(value) => formatUsd(value, { isCompact: true })}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={chartColor}
          strokeWidth={2}
          fill="url(#historyFill)"
        />
      </AreaChart>
    </ChartContainer>
  );
}
