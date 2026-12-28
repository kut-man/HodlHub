export function formatQuantity(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 9 });
}
