import { useContext } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import AddTransactionDialog from "./add-transaction-dialog";
import PerformanceLabel from "../performance-tiles/labels/performance-label";
import ProfitLossLabel from "../performance-tiles/labels/profit-loss-label";
import BalanceLabel from "../performance-tiles/labels/balance-label";
import { GlobalContext } from "@/pages/portfolio";
import { PortfolioActions } from "./portfolio-actions";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import type { AvatarValues } from "../portfolio-dialog/avatar-assets";
import { DeltaBadge } from "@/components/shared/delta-badge";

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
    <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <PortfolioIcon size="small" color={color} avatar={avatar} />
          <span className="text-sm font-medium text-muted-foreground">
            {name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={privacy ? "Hide balances" : "Show balances"}
            onClick={changeVisibility}
            className="text-muted-foreground hover:text-foreground"
          >
            {privacy ? (
              <Eye className="size-3.5" />
            ) : (
              <EyeOff className="size-3.5" />
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <BalanceLabel
            balance={totalAmount}
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
          />
          {!isEmptyPortfolio ? (
            <DeltaBadge value={valueChange24h} variant="pill" showIcon={false}>
              <ProfitLossLabel
                profitLoss={valueChange24h}
                className="text-xs"
              />
              {valueChangePercentage24h !== 0 ? (
                <span className="ml-1 inline-flex items-center">
                  (
                  <PerformanceLabel
                    className="text-xs"
                    performance={valueChangePercentage24h}
                  />
                  )
                </span>
              ) : null}
              <span className="ml-1 opacity-75">24h</span>
            </DeltaBadge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {setShowCharts ? (
          <div className="mr-2 hidden items-center gap-2 sm:inline-flex">
            <Switch
              defaultChecked={true}
              onCheckedChange={() => setShowCharts((prev: boolean) => !prev)}
              id="show-charts"
            />
            <Label
              htmlFor="show-charts"
              className="text-xs font-medium text-muted-foreground"
            >
              Charts
            </Label>
          </div>
        ) : null}

        <AddTransactionDialog
          size="sm"
          label={
            <>
              <Plus className="size-4" />
              Add Transaction
            </>
          }
        />

        <PortfolioActions />
      </div>
    </div>
  );
}
