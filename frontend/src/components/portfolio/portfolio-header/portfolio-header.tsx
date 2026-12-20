import { useContext } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import AddTransactionDialog from "./add-transaction-dialog";
import ProfitLossLabel from "../performance-tiles/labels/profit-loss-label";
import BalanceLabel from "../performance-tiles/labels/balance-label";
import { GlobalContext } from "@/lib/portfolio-context";
import { PortfolioActions } from "./portfolio-actions";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import type { AvatarValues } from "../portfolio-dialog/avatar-assets";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { formatPercent } from "@/lib/format";

interface PortfolioHeaderProps {
  isEmptyPortfolio?: boolean;
  showCharts?: boolean;
  setShowCharts?: React.Dispatch<React.SetStateAction<boolean>>;
  changeVisibility: () => void;
  totalAmount: number;
  valueChange24h: number;
  valueChangePercentage24h: number;
}

export default function PortfolioHeader({
  isEmptyPortfolio,
  showCharts,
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
            size="icon-sm"
            aria-label={privacy ? "Hide balances" : "Show balances"}
            onClick={changeVisibility}
            className="text-muted-foreground hover:text-foreground"
          >
            {privacy ? (
              <Eye className="size-4" />
            ) : (
              <EyeOff className="size-4" />
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <BalanceLabel
            balance={totalAmount}
            className="text-3xl leading-none font-semibold tracking-tight sm:text-4xl"
          />
          {!isEmptyPortfolio ? (
            <DeltaBadge
              value={valueChange24h}
              variant="pill"
              masked={!privacy}
            >
              <ProfitLossLabel
                profitLoss={valueChange24h}
                className="text-xs"
              />
              {valueChangePercentage24h !== 0 ? (
                <span className="tabular-nums">
                  ({formatPercent(valueChangePercentage24h, { visible: privacy })})
                </span>
              ) : null}
              <span className="opacity-70">24h</span>
            </DeltaBadge>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {setShowCharts && showCharts !== undefined ? (
          <Field
            orientation="horizontal"
            className="mr-1 hidden w-auto items-center gap-2 md:inline-flex"
          >
            <Switch
              checked={showCharts}
              onCheckedChange={setShowCharts}
              id="show-charts"
            />
            <FieldLabel
              htmlFor="show-charts"
              className="text-xs font-medium text-muted-foreground"
            >
              Charts
            </FieldLabel>
          </Field>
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
