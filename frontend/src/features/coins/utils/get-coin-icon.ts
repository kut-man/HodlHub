const iconUrls = import.meta.glob<string>("/src/assets/coin-icons/*.png", {
  eager: true,
  import: "default",
});

export function getCoinIcon(ticker: string): string | undefined {
  return iconUrls[`/src/assets/coin-icons/${ticker}.png`];
}
