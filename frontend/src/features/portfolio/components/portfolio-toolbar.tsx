import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { usePortfolio } from "@/features/portfolio/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import type { PortfolioSummary } from "@/features/portfolio/types";
import { TransactionDialog } from "@/features/transaction/components/transaction-dialog";
import { PortfolioActionsMenu } from "./portfolio-actions-menu";

interface PortfolioToolbarProps {
  portfolio: PortfolioSummary;
  isChartGridVisible?: boolean;
  onChartGridVisibleChange?: (isVisible: boolean) => void;
}

export function PortfolioToolbar({
  portfolio,
  isChartGridVisible,
  onChartGridVisibleChange,
}: PortfolioToolbarProps) {
  const { isBalanceVisible } = usePortfolioContext();
  const { data: portfolioDetails } = usePortfolio(portfolio.id);
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);

  return (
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
          <Button size="sm">
            <Plus data-icon="inline-start" />
            Add Transaction
          </Button>
        }
        open={isTransactionDialogOpen}
        onOpenChange={setIsTransactionDialogOpen}
        portfolioId={portfolio.id}
        holdings={portfolioDetails?.holdings}
        isBalanceVisible={isBalanceVisible}
      />

      <PortfolioActionsMenu portfolio={portfolio} />
    </div>
  );
}
