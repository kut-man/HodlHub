import type { AvatarValues } from "./avatar-assets";

export interface ChangeAvatarProps {
  iconProperties: AvatarValues;
  changeProfileAvatar: (avatarProperties: AvatarValues) => void;
}

export interface PortfolioDialogProps {
  iconProperties: AvatarValues;
  changeCurrentDialogPage: () => void;
  onPortfolioCreate: () => void;
  editPortfolio?: boolean;
  portfolioName?: string;
  setPortfolioName?: (name: string) => void;
}

export type Holding = {
  ticker: string;
  name: string;
  quantity: number;
  averagePurchasePrice: number;
  currentPrice: number;
  totalValue: number;
  oneHourChangePercent: number;
  yesterdayChangePercent: number;
  sevenDaysChangePercent: number;
  plValue: number;
  plPercentValue: number;
};

type Statistics = {
  totalPlValue: number;
  totalPlPercentValue: number;
  bestPlValue: number;
  bestPlPercentValue: number;
  bestName: string;
  bestTicker: string;
  worstPlValue: number;
  worstPlPercentValue: number;
  worstName: string;
  worstTicker: string;
};

export type PortfolioListFields = AvatarValues & {
  id: number;
  name: string;
  totalAmount: number;
};

export type PortfolioFields = PortfolioListFields & {
  valueChange24h: number;
  valueChangePercentage24h: number;
  holdings: Holding[];
  statistics: Statistics;
};
