import { cn } from "cn";
import { ImageAvatar } from "@/components/shared/image-avatar";
import type { Coin } from "@/features/coin/types";
import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";

interface CoinAvatarProps {
  coin: Pick<Coin, "name" | "ticker">;
  className?: string;
}

export function CoinAvatar({
  coin: { name, ticker },
  className,
}: CoinAvatarProps) {
  return (
    <ImageAvatar
      // Many coin icons are black on transparent, made for light pages only.
      className={cn("dark:bg-white", className)}
      alt={`${name} icon`}
      src={getCoinIcon(ticker)}
    />
  );
}
