import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import { apiFetch, COIN_URL } from "@/lib/api";
import type { ApiResponse } from "@/lib/auth-context";
import { cryptoAssets } from "./coin-icon-url";
import CoinSelectDialog from "./coin-select-dialog";
import { CoinSelectPopover } from "./coin-select-popover";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export type Coin = {
  ticker: string;
  name: string;
  currentPrice: number;
};

type CoinSelectProps = {
  onSelectedChange: (coin: Coin) => void;
  defaultSelectedCoinTicker?: string;
};

export function CoinSelect({
  onSelectedChange,
  defaultSelectedCoinTicker,
}: CoinSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedCoin, setSelectedCoin] = React.useState<Coin>();
  const isMobile = useIsMobile();

  const { data, isPending, isError, refetch } = useQuery<ApiResponse<Coin[]>>({
    queryKey: ["coins"],
    queryFn: () =>
      apiFetch<ApiResponse<Coin[]>>(COIN_URL, {
        fallbackError: "Couldn't load available coins",
      }),
    refetchOnWindowFocus: false,
  });

  React.useEffect(() => {
    if (data?.data?.length && !selectedCoin) {
      const initialCoin = defaultSelectedCoinTicker
        ? data.data.find((coin) => coin.ticker === defaultSelectedCoinTicker)
        : data.data[0];

      if (initialCoin) {
        setSelectedCoin(initialCoin);
        onSelectedChange(initialCoin);
      }
    }
  }, [data, defaultSelectedCoinTicker, onSelectedChange, selectedCoin]);

  const handleSelect = (coin: Coin) => {
    setSelectedCoin(coin);
    onSelectedChange(coin);
    setOpen(false);
  };

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
        <span>Couldn&apos;t load assets.</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const trigger = (
    <Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      className="w-full justify-between"
    >
      {selectedCoin ? (
        <div className="flex items-center gap-2">
          <AvatarWithSkeleton
            className="size-5"
            alt={`${selectedCoin.name} icon`}
            src={cryptoAssets[selectedCoin.ticker]?.logo}
          />
          <span>{selectedCoin.name}</span>
          <span className="text-muted-foreground">{selectedCoin.ticker}</span>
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
              {data?.data?.map((coin) => (
                <CommandItem
                  key={coin.ticker}
                  value={`${coin.name} ${coin.ticker}`}
                  onSelect={() => handleSelect(coin)}
                  className="gap-2 rounded-md"
                >
                  <AvatarWithSkeleton
                    className="size-5"
                    alt={`${coin.name} icon`}
                    src={cryptoAssets[coin.ticker]?.logo}
                  />
                  <span>{coin.name}</span>
                  <span className="text-muted-foreground">{coin.ticker}</span>
                  <Check
                    className={cn(
                      "ml-auto",
                      selectedCoin?.ticker === coin.ticker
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

  return isMobile ? (
    <CoinSelectDialog
      open={open}
      setOpen={setOpen}
      trigger={trigger}
      list={list}
    />
  ) : (
    <CoinSelectPopover
      open={open}
      setOpen={setOpen}
      trigger={trigger}
      list={list}
    />
  );
}
