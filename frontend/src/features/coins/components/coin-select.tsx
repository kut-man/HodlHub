import * as React from "react";
import { AlertCircle, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "cn";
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
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import { apiFetch, COIN_URL } from "@/lib/api-client";
import type { ApiResponse } from "@/features/auth/context";
import { cryptoAssets } from "@/features/coins/utils/get-coin-icon";
import CoinSelectDialog from "./coin-select-dialog";
import { CoinSelectPopover } from "./coin-select-popover";
import AvatarWithSkeleton from "@/components/shared/image-avatar";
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

  const defaultCoin = data?.data?.length
    ? defaultSelectedCoinTicker
      ? data.data.find((coin) => coin.ticker === defaultSelectedCoinTicker)
      : data.data[0]
    : undefined;
  const activeCoin = selectedCoin ?? defaultCoin;
  const hasInitialized = React.useRef(false);

  React.useEffect(() => {
    if (!hasInitialized.current && defaultCoin) {
      hasInitialized.current = true;
      onSelectedChange(defaultCoin);
    }
  }, [defaultCoin, onSelectedChange]);

  const handleSelect = (coin: Coin) => {
    hasInitialized.current = true;
    setSelectedCoin(coin);
    onSelectedChange(coin);
    setOpen(false);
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
      aria-expanded={open}
      className="w-full justify-between"
    >
      {activeCoin ? (
        <div className="flex items-center gap-2">
          <AvatarWithSkeleton
            className="size-5"
            alt={`${activeCoin.name} icon`}
            src={cryptoAssets[activeCoin.ticker]?.logo}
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
