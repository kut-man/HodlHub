import type { Coin } from "@/features/coin/types";
import { CoinAvatar } from "./coin-avatar";

interface CoinLabelProps {
  coin: Pick<Coin, "name" | "ticker">;
}

export function CoinLabel({ coin }: CoinLabelProps) {
  return (
    <div className="flex items-center gap-2.5">
      <CoinAvatar className="size-7" coin={coin} />
      <div className="flex flex-col gap-0.5 leading-tight">
        <span className="font-medium text-foreground">{coin.name}</span>
        <span className="text-xs text-muted-foreground">{coin.ticker}</span>
      </div>
    </div>
  );
}
