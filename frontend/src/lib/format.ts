export const PRIVACY_MASK = "••••••";

export function formatUsd(value: number, visible = true): string {
  if (!visible) return PRIVACY_MASK;
  return value.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

export function formatSignedUsd(value: number, visible = true): string {
  if (!visible) return PRIVACY_MASK;
  const formatted = Math.abs(value).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
  return `${value < 0 ? "-" : "+"}${formatted}`;
}

export function formatPercent(
  value: number,
  options?: { visible?: boolean; decimals?: number }
): string {
  const { visible = true, decimals = 2 } = options ?? {};
  if (!visible) return PRIVACY_MASK;
  return `${Math.abs(value).toFixed(decimals)}%`;
}

export function formatChartTimestamp(
  timestamp: string,
  interval: "5m" | "1h" | "6h" | "1d"
): string {
  const date = new Date(timestamp);
  if (interval.endsWith("m")) {
    return date.toLocaleString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}
