import { ImageAvatar } from "@/components/shared/image-avatar";
import { Card, CardContent } from "@/components/ui/card";
import { PerformanceLabel } from "./performance-label";
import { ProfitLossLabel } from "./profit-loss-label";

interface PerformanceTileProps {
  description: string;
  avatarUrl?: string;
  title: string | number;
  performance: number;
  profitLoss?: number;
}

export function PerformanceTile({
  description,
  avatarUrl,
  title,
  performance,
  profitLoss,
}: PerformanceTileProps) {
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
              <ProfitLossLabel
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
            <ProfitLossLabel
              isNeutral
              className="text-xs text-muted-foreground"
              profitLoss={profitLoss}
            />
          ) : null}
          <PerformanceLabel performance={performance} />
        </div>
      </CardContent>
    </Card>
  );
}
