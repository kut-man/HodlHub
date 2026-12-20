import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import AddTransactionDialog from "./add-transaction-dialog";
import PerformanceLabel from "../performance-tiles/labels/performance-label";
import ProfitLossLabel from "../performance-tiles/labels/profit-loss-label";
import BalanceLabel from "../performance-tiles/labels/balance-label";
import { GlobalContext } from "@/pages/portfolio";
import { useContext } from "react";
import { PortfolioActions } from "./portfolio-actions";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import type { AvatarValues } from "../portfolio-dialog/avatar-assets";
import { Eye, EyeClosed } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

interface PortfolioHeaderProps {
  isEmptyPortfolio?: boolean;
  setShowCharts?: React.Dispatch<React.SetStateAction<boolean>>;
  changeVisibility: () => void;
  totalAmount: number;
  valueChange24h: number;
  valueChangePercentage24h: number;
}

export default function PortfolioHeader({
  isEmptyPortfolio,
  setShowCharts,
  changeVisibility,
  totalAmount,
  valueChange24h,
  valueChangePercentage24h,
}: PortfolioHeaderProps) {
  const { privacy, portfolio } = useContext(GlobalContext);
  const { color, avatar, name } = portfolio as AvatarValues & { name: string };
  return (
    <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center justify-start gap-2 max-md:hidden">
          <PortfolioIcon
            size="small"
            color={color}
            avatar={avatar}
            className="ml-0"
          />
          <span className="text-lg">{name}</span>
        </div>
        <div className="flex items-center justify-start gap-2">
          <BalanceLabel
            balance={totalAmount}
            className="text-3xl font-bold tabular-nums"
          />
          <Toggle
            aria-label="Toggle privacy mode"
            pressed={privacy}
            onPressedChange={changeVisibility}
          >
            {privacy ? <EyeClosed /> : <Eye />}
          </Toggle>
        </div>
        <div
          className={`my-1 flex items-end justify-start font-medium tabular-nums ${
            valueChange24h >= 0 ? "text-positive" : "text-negative"
          } ${isEmptyPortfolio ? "hidden" : ""}`}
        >
          <ProfitLossLabel
            className="mr-2 text-base"
            profitLoss={valueChange24h}
          />
          {valueChangePercentage24h != 0 ? (
            <PerformanceLabel
              className="mr-2 text-base"
              performance={valueChangePercentage24h}
            />
          ) : null}
          (24h)
        </div>
      </div>
      <div className="flex items-center gap-4">
        {setShowCharts ? (
          <div className="hidden items-center space-x-2 sm:inline-flex">
            <Label htmlFor="show-charts">Show Charts</Label>
            <Switch
              defaultChecked={true}
              onCheckedChange={() => setShowCharts((prev: boolean) => !prev)}
              id="show-charts"
            />
          </div>
        ) : null}

        <AddTransactionDialog label="+ Add Transaction" />

        <PortfolioActions />
      </div>
    </div>
  );
}
