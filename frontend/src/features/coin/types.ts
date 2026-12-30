export interface Coin {
  ticker: string;
  name: string;
  /** Missing while live prices are unavailable. */
  currentPrice?: number;
}
