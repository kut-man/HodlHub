import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CoinAvatar } from "@/features/coin/components/coin-avatar";
import type { Coin } from "@/features/coin/types";
import { PortfolioPerformanceLabel } from "./portfolio-performance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";

interface PortfolioPerformanceTileProps {
  description: string;
  coin?: Pick<Coin, "name" | "ticker">;
  title: ReactNode;
  performance: number;
  profitLoss?: number;
}

export function PortfolioPerformanceTile({
  description,
  coin,
  title,
  performance,
  profitLoss,
}: PortfolioPerformanceTileProps) {
  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-2 px-5">
        <span className="text-xs font-medium text-muted-foreground">
          {description}
        </span>
        <div className="flex items-center gap-2">
          {coin ? <CoinAvatar className="size-5" coin={coin} /> : null}
          <span className="truncate text-lg leading-tight font-semibold tracking-tight">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          {profitLoss !== undefined ? (
            <PortfolioProfitLossLabel
              isNeutral
              className="text-xs text-muted-foreground"
              profitLoss={profitLoss}
            />
          ) : null}
          <PortfolioPerformanceLabel performance={performance} />
        </div>
      </CardContent>
    </Card>
  );
}
