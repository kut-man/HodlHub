import type { ReactNode } from "react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PortfolioHolding } from "@/features/portfolio/types";
import { PortfolioAllocationChart } from "./portfolio-allocation-chart";

interface PortfolioAllocationCardProps {
  holdings: PortfolioHolding[];
  viewToggle: ReactNode;
  className?: string;
}

export function PortfolioAllocationCard({
  holdings,
  viewToggle,
  className,
}: PortfolioAllocationCardProps) {
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex flex-col gap-0.5 max-lg:hidden">
          <CardTitle className="text-sm font-semibold">Allocation</CardTitle>
          <CardDescription className="text-xs">
            Breakdown by asset value
          </CardDescription>
        </div>
        {viewToggle}
      </CardHeader>
      <CardContent className="pt-2">
        <PortfolioAllocationChart holdings={holdings} />
      </CardContent>
    </Card>
  );
}
