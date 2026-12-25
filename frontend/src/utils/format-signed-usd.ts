import { formatUsd } from "./format-usd";

export function formatSignedUsd(value: number) {
  return `${value < 0 ? "-" : "+"}${formatUsd(Math.abs(value))}`;
}
