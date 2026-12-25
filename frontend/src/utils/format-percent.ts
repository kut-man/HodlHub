export function formatPercent(value: number, decimals = 2) {
  return `${Math.abs(value).toFixed(decimals)}%`;
}
