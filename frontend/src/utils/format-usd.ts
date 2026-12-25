interface FormatUsdOptions {
  isCompact?: boolean;
}

export function formatUsd(
  value: unknown,
  { isCompact = false }: FormatUsdOptions = {}
) {
  return Number(value).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    ...(isCompact && {
      notation: "compact",
      maximumFractionDigits: 2,
    }),
  });
}
