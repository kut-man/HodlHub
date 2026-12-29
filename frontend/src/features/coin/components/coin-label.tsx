import { ImageAvatar } from "@/components/shared/image-avatar";
import type { Coin } from "@/features/coin/types";
import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";

interface CoinLabelProps {
  coin: Pick<Coin, "name" | "ticker">;
}

export function CoinLabel({ coin: { name, ticker } }: CoinLabelProps) {
  return (
    <div className="flex items-center gap-2.5">
      <ImageAvatar
        className="size-7"
        alt={`${name} icon`}
        src={getCoinIcon(ticker)}
      />
      <div className="flex flex-col gap-0.5 leading-tight">
        <span className="font-medium text-foreground">{name}</span>
        <span className="text-xs text-muted-foreground">{ticker}</span>
      </div>
    </div>
  );
}
