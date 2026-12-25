import { useState } from "react";
import { Eye, EyeOff, Plus } from "lucide-react";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { TransactionDialog } from "@/features/transaction/components/transaction-dialog";
import { formatPercent } from "@/utils/format-percent";
import { maskValue } from "@/utils/mask-value";
import { PortfolioActionsMenu } from "./portfolio-actions-menu";
import { PortfolioAvatar } from "./portfolio-avatar";
import { PortfolioBalanceLabel } from "./portfolio-balance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";

interface PortfolioHeaderProps {
  totalAmount: number;
  valueChange?: { amount: number; percentage: number };
  isChartGridVisible?: boolean;
  onChartGridVisibleChange?: (isVisible: boolean) => void;
}

export function PortfolioHeader({
  totalAmount,
  valueChange,
  isChartGridVisible,
  onChartGridVisibleChange,
}: PortfolioHeaderProps) {
  const { portfolio, isBalanceVisible, toggleBalanceVisibility } =
    usePortfolioContext();
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);

  if (!portfolio) return null;

  return (
    <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <PortfolioAvatar size="small" portfolio={portfolio} />
          <span className="text-sm font-medium text-muted-foreground">
            {portfolio.name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={isBalanceVisible ? "Hide balances" : "Show balances"}
            onClick={toggleBalanceVisibility}
            className="text-muted-foreground hover:text-foreground"
          >
            {isBalanceVisible ? <Eye /> : <EyeOff />}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PortfolioBalanceLabel
            balance={totalAmount}
            className="text-3xl leading-none font-semibold tracking-tight sm:text-4xl"
          />
          {valueChange ? (
            <DeltaBadge
              value={valueChange.amount}
              variant="pill"
              isMasked={!isBalanceVisible}
            >
              <PortfolioProfitLossLabel
                profitLoss={valueChange.amount}
                className="text-xs"
              />
              {valueChange.percentage !== 0 ? (
                <span className="tabular-nums">
                  (
                  {maskValue(
                    formatPercent(valueChange.percentage),
                    isBalanceVisible
                  )}
                  )
                </span>
              ) : null}
              <span className="opacity-70">24h</span>
            </DeltaBadge>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {onChartGridVisibleChange ? (
          <Field
            orientation="horizontal"
            className="mr-1 hidden w-auto items-center gap-2 md:inline-flex"
          >
            <Switch
              checked={isChartGridVisible}
              onCheckedChange={onChartGridVisibleChange}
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

        <TransactionDialog
          trigger={
            <Button type="button" size="sm">
              <Plus data-icon="inline-start" />
              Add Transaction
            </Button>
          }
          open={isTransactionDialogOpen}
          onOpenChange={setIsTransactionDialogOpen}
          portfolioId={portfolio.id}
        />

        <PortfolioActionsMenu portfolio={portfolio} />
      </div>
    </div>
  );
}
