import { type ComponentProps, useEffect, useMemo, useRef } from "react";
import { AlertCircle } from "lucide-react";
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { COIN_USD } from "@/features/coin/constants";
import { useCoinList } from "@/features/coin/hooks/use-coin-list";
import type { Coin } from "@/features/coin/types";
import { CoinAvatar } from "./coin-avatar";

interface CoinSelectProps {
  id?: string;
  /** The first coin is selected until there is one. */
  ticker?: string;
  onCoinChange: (coin: Coin) => void;
  hasUsd?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
}

export function CoinSelect({
  id,
  ticker,
  onCoinChange,
  hasUsd,
  isInvalid,
  isDisabled,
}: CoinSelectProps) {
  const { data, isPending, isError, refetch } = useCoinList();
  const coins = useMemo(
    () => (data && hasUsd ? [COIN_USD, ...data] : data),
    [data, hasUsd]
  );

  const activeCoin = ticker
    ? coins?.find((coin) => coin.ticker === ticker)
    : coins?.[0];
  const hasInitialized = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!hasInitialized.current && activeCoin) {
      hasInitialized.current = true;
      onCoinChange(activeCoin);
    }
  }, [activeCoin, onCoinChange]);

  const handleValueChange = (coin: Coin | null) => {
    if (!coin || coin.ticker === activeCoin?.ticker) return;
    onCoinChange(coin);
  };

  const handleKeyDown: ComponentProps<typeof ComboboxInput>["onKeyDown"] = (
    event
  ) => {
    const hasHighlightedCoin = event.currentTarget.hasAttribute(
      "aria-activedescendant"
    );
    if (event.key !== "Enter" || hasHighlightedCoin) return;
    event.preventDefault();
    event.preventBaseUIHandler();
  };

  if (isError && !coins) {
    return (
      <Alert
        variant="destructive"
        className="items-center *:[svg]:row-span-1 *:[svg]:translate-y-0"
      >
        <AlertCircle />
        <AlertDescription>Couldn&apos;t load assets.</AlertDescription>
        <AlertAction className="top-1/2 -translate-y-1/2">
          <Button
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
      onOpenChange={(open, { reason }) => {
        if (open && reason === "trigger-press") inputRef.current?.select();
      }}
      itemToStringLabel={(coin) => `${coin.name} (${coin.ticker})`}
      isItemEqualToValue={(coin, value) => coin.ticker === value.ticker}
    >
      <ComboboxInput
        ref={inputRef}
        onClick={(event) => event.currentTarget.select()}
        onKeyDown={handleKeyDown}
        id={id}
        className="w-full"
        disabled={isPending || isDisabled}
        aria-invalid={isInvalid}
        placeholder={isPending ? "Loading assets..." : "Search assets..."}
      />
      <ComboboxContent>
        <ComboboxEmpty>No coin found.</ComboboxEmpty>
        <ComboboxList>
          {(coin: Coin) => (
            <ComboboxItem key={coin.ticker} value={coin}>
              <CoinAvatar className="size-5" coin={coin} />
              <span>{coin.name}</span>
              <span className="text-muted-foreground">{coin.ticker}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
