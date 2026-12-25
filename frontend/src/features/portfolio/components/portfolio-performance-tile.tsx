import { ImageAvatar } from "@/components/shared/image-avatar";
import { Card, CardContent } from "@/components/ui/card";
import { PortfolioPerformanceLabel } from "./portfolio-performance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";

interface PortfolioPerformanceTileProps {
  description: string;
  avatarUrl?: string;
  title: string | number;
  performance: number;
  profitLoss?: number;
}

export function PortfolioPerformanceTile({
  description,
  avatarUrl,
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
          {avatarUrl ? (
            <ImageAvatar
              className="size-5 shrink-0"
              alt={`${description} icon`}
              src={avatarUrl}
            />
          ) : null}
          <span className="truncate text-lg leading-tight font-semibold tracking-tight">
            {typeof title === "number" ? (
              <PortfolioProfitLossLabel
                isNeutral
                className="text-foreground"
                profitLoss={title}
              />
            ) : (
              title
            )}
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
