import { formatUsd } from "./format-usd";

/** Shows cents, and up to four digits below 1, where a cent is a lot. */
export function formatPrice(value: number, currency: string) {
  const isBelowCent = value !== 0 && Math.abs(value) < 0.01;
  if (currency === "USD" && (isBelowCent || Math.abs(value) >= 1)) {
    return formatUsd(value);
  }

  const number = value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: Math.abs(value) < 1 ? 4 : 2,
    ...(isBelowCent && { maximumSignificantDigits: 4 }),
  });
  return currency === "USD" ? `$${number}` : `${number} ${currency}`;
}
