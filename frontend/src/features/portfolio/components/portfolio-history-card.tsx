import { type ReactNode, useState } from "react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PortfolioHistoryInterval } from "@/features/portfolio/types";
import { PortfolioHistoryChart } from "./portfolio-history-chart";
import { PortfolioHistoryIntervalToggle } from "./portfolio-history-interval-toggle";

interface PortfolioHistoryCardProps {
  viewToggle: ReactNode;
  className?: string;
}

export function PortfolioHistoryCard({
  viewToggle,
  className,
}: PortfolioHistoryCardProps) {
  const [interval, setSelectedInterval] =
    useState<PortfolioHistoryInterval>("1d");

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex flex-col gap-0.5 max-lg:hidden">
          <CardTitle className="text-sm font-semibold">
            Portfolio History
          </CardTitle>
          <CardDescription className="text-xs">
            Net worth over selected period
          </CardDescription>
        </div>
        {viewToggle}
        <PortfolioHistoryIntervalToggle
          value={interval}
          onValueChange={setSelectedInterval}
        />
      </CardHeader>
      <CardContent className="pt-2">
        <PortfolioHistoryChart interval={interval} />
      </CardContent>
    </Card>
  );
}
