import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import type { Holding } from "../portfolio-dialog/portfolio-dialog-interfaces";
import TimeIntervalSelector from "./time-interval-selector";
import HistoryChart from "./history-chart";
import { AllocationChart } from "./allocation-chart";
import { useMediaQuery } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface ChartProps {
  variant: "area" | "donut";
  className?: string;
  data: Holding[];
}

const meta: Record<
  ChartProps["variant"],
  { title: string; subtitle: string }
> = {
  area: {
    title: "Portfolio History",
    subtitle: "Net worth over selected period",
  },
  donut: {
    title: "Allocation",
    subtitle: "Breakdown by asset value",
  },
};

export type ChartTimeIntervals = "5m" | "1h" | "6h" | "1d";

export default function Chart(props: ChartProps) {
  const [chart, setChart] = useState(props.variant);
  const [selectedTimeInterval, setSelectedTimeInterval] =
    useState<ChartTimeIntervals>("1d");
  const isTwoColumn = useMediaQuery("(min-width: 1024px)");

  useEffect(() => {
    if (isTwoColumn) setChart(props.variant);
  }, [props.variant, isTwoColumn]);

  return (
    <Card className={cn("w-full", props.className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="space-y-0.5 max-lg:hidden">
          <CardTitle className="text-sm font-semibold">
            {meta[chart].title}
          </CardTitle>
          <CardDescription className="text-xs">
            {meta[chart].subtitle}
          </CardDescription>
        </div>

        <Tabs
          value={chart}
          onValueChange={(value) => setChart(value as ChartProps["variant"])}
          className="lg:hidden"
        >
          <TabsList className="h-7">
            <TabsTrigger className="px-2.5 text-xs" value="area">
              {meta.area.title}
            </TabsTrigger>
            <TabsTrigger className="px-2.5 text-xs" value="donut">
              {meta.donut.title}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {chart === "area" ? (
          <TimeIntervalSelector
            value={selectedTimeInterval}
            onValueChange={(value) =>
              setSelectedTimeInterval(value as ChartTimeIntervals)
            }
          />
        ) : null}
      </CardHeader>

      <CardContent className="pt-2">
        {chart === "area" ? (
          <HistoryChart interval={selectedTimeInterval} />
        ) : (
          <AllocationChart data={props.data} />
        )}
      </CardContent>
    </Card>
  );
}
