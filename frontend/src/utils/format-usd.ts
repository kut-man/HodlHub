interface FormatUsdOptions {
  isCompact?: boolean;
}

export function formatUsd(
  value: unknown,
  { isCompact = false }: FormatUsdOptions = {}
) {
  const amount = Number(value);
  const isBelowCent = amount !== 0 && Math.abs(amount) < 0.01;

  return amount.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    ...(isCompact && {
      notation: "compact",
      maximumFractionDigits: 2,
    }),
    ...(isBelowCent && { maximumSignificantDigits: 4 }),
  });
}
