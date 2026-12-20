import { Card, CardContent } from "@/components/ui/card";
import PerformanceLabel from "./labels/performance-label";
import ProfitLossLabel from "./labels/profit-loss-label";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";

interface TileProps {
  description: string;
  avatarSrc?: string;
  title: string | number;
  performance: number;
  profitLoss?: number;
}

export default function Tile({
  description,
  avatarSrc,
  title,
  performance,
  profitLoss,
}: TileProps) {
  return (
    <Card className="py-4">
      <CardContent className="flex flex-col gap-2 px-5">
        <span className="text-xs font-medium text-muted-foreground">
          {description}
        </span>
        <div className="flex items-center gap-2">
          {avatarSrc ? (
            <AvatarWithSkeleton
              className="size-5 shrink-0"
              alt={`${description} icon`}
              src={avatarSrc}
            />
          ) : null}
          <span className="truncate text-lg leading-tight font-semibold tracking-tight">
            {typeof title === "number" ? (
              <ProfitLossLabel
                neutral
                className="text-lg font-semibold text-foreground"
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
              className="text-xs text-muted-foreground"
              neutral
              profitLoss={profitLoss}
            />
          ) : null}
          <PerformanceLabel className="text-xs" performance={performance} />
        </div>
      </CardContent>
    </Card>
  );
}
