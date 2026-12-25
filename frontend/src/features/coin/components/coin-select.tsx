import { useEffect, useRef, useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { InputGroupAddon } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useCoinList } from "@/features/coin/hooks/use-coin-list";
import type { Coin } from "@/features/coin/types";
import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";

interface CoinLabelProps {
  coin: Coin;
}

function CoinLabel({ coin }: CoinLabelProps) {
  return (
    <span className="flex items-center gap-2">
      <ImageAvatar
        className="size-5"
        alt={`${coin.name} icon`}
        src={getCoinIcon(coin.ticker)}
      />
      <span>{coin.name}</span>
      <span className="text-muted-foreground">{coin.ticker}</span>
    </span>
  );
}

interface CoinSelectProps {
  id?: string;
  onCoinChange: (coin: Coin) => void;
  defaultTicker?: string;
}

export function CoinSelect({
  id,
  onCoinChange,
  defaultTicker,
}: CoinSelectProps) {
  const [selectedCoin, setSelectedCoin] = useState<Coin>();
  const { data: coins, isPending, isError, refetch } = useCoinList();

  const defaultCoin = defaultTicker
    ? coins?.find((coin) => coin.ticker === defaultTicker)
    : coins?.[0];
  const activeCoin = selectedCoin ?? defaultCoin;
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current && defaultCoin) {
      hasInitialized.current = true;
      onCoinChange(defaultCoin);
    }
  }, [defaultCoin, onCoinChange]);

  const handleValueChange = (coin: Coin | null) => {
    if (!coin || coin.ticker === activeCoin?.ticker) return;
    setSelectedCoin(coin);
    onCoinChange(coin);
  };

  if (isError) {
    return (
      <Alert
        variant="destructive"
        className="items-center *:[svg]:row-span-1 *:[svg]:translate-y-0"
      >
        <AlertCircle />
        <AlertDescription>Couldn&apos;t load assets.</AlertDescription>
        <AlertAction className="top-1/2 -translate-y-1/2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="text-foreground"
            onClick={() => refetch()}
          >
            Retry
          </Button>
        </AlertAction>
      </Alert>
    );
  }

  return (
    <Combobox
      autoHighlight
      items={coins}
      value={activeCoin ?? null}
      onValueChange={handleValueChange}
      itemToStringLabel={(coin) => `${coin.name} ${coin.ticker}`}
      isItemEqualToValue={(coin, value) => coin.ticker === value.ticker}
    >
      <ComboboxTrigger
        id={id}
        disabled={isPending}
        render={
          <Button
            variant="outline"
            className="w-full justify-between font-normal"
          />
        }
      >
        {activeCoin ? (
          <CoinLabel coin={activeCoin} />
        ) : isPending ? (
          <Skeleton className="h-4 w-28" />
        ) : (
          "Select asset..."
        )}
      </ComboboxTrigger>
      <ComboboxContent className="min-w-(--anchor-width)">
        <ComboboxInput showTrigger={false} placeholder="Search asset...">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxEmpty>No coin found.</ComboboxEmpty>
        <ComboboxList>
          {(coin: Coin) => (
            <ComboboxItem key={coin.ticker} value={coin}>
              <CoinLabel coin={coin} />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
