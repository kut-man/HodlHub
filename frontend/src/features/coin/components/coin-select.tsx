import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { AlertCircle, Check, ChevronsUpDown } from "lucide-react";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { useCoinList } from "@/features/coin/hooks/use-coin-list";
import type { Coin } from "@/features/coin/types";
import { getCoinIcon } from "@/features/coin/utils/get-coin-icon";
import { useIsMobile } from "@/hooks/use-mobile";
import { CoinSelectDialog } from "./coin-select-dialog";
import { CoinSelectPopover } from "./coin-select-popover";

interface CoinSelectProps {
  onCoinChange: (coin: Coin) => void;
  defaultTicker?: string;
}

export function CoinSelect({ onCoinChange, defaultTicker }: CoinSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<Coin>();
  const isMobile = useIsMobile();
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

  const handleSelect = (coin: Coin) => {
    hasInitialized.current = true;
    setSelectedCoin(coin);
    onCoinChange(coin);
    setIsOpen(false);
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

  const trigger = (
    <Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={isOpen}
      className="w-full justify-between"
    >
      {activeCoin ? (
        <div className="flex items-center gap-2">
          <ImageAvatar
            className="size-5"
            alt={`${activeCoin.name} icon`}
            src={getCoinIcon(activeCoin.ticker)}
          />
          <span>{activeCoin.name}</span>
          <span className="text-muted-foreground">{activeCoin.ticker}</span>
        </div>
      ) : isPending ? (
        <Skeleton className="h-4 w-28" />
      ) : (
        "Select asset..."
      )}
      <ChevronsUpDown data-icon="inline-end" className="opacity-50" />
    </Button>
  );

  const list = (
    <Command>
      <CommandInput placeholder="Search asset..." />
      <CommandList className="max-h-60">
        {isPending ? (
          <div className="flex flex-col gap-1 p-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <Skeleton key={num} className="h-8 w-full rounded-md" />
            ))}
          </div>
        ) : (
          <>
            <CommandEmpty>No coin found.</CommandEmpty>
            <CommandGroup>
              {coins?.map((coin) => (
                <CommandItem
                  key={coin.ticker}
                  value={`${coin.name} ${coin.ticker}`}
                  onSelect={() => handleSelect(coin)}
                  className="gap-2 rounded-md"
                >
                  <ImageAvatar
                    className="size-5"
                    alt={`${coin.name} icon`}
                    src={getCoinIcon(coin.ticker)}
                  />
                  <span>{coin.name}</span>
                  <span className="text-muted-foreground">{coin.ticker}</span>
                  <Check
                    className={cn(
                      "ml-auto",
                      activeCoin?.ticker === coin.ticker
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </Command>
  );

  const Container = isMobile ? CoinSelectDialog : CoinSelectPopover;

  return (
    <Container
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger={trigger}
      list={list}
    />
  );
}
