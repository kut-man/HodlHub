import { Eye, EyeOff } from "lucide-react";
import { DeltaBadge } from "@/components/shared/delta-badge";
import { Button } from "@/components/ui/button";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import type {
  PortfolioSummary,
  PortfolioValueChange,
} from "@/features/portfolio/types";
import { formatPercent } from "@/utils/format-percent";
import { maskValue } from "@/utils/mask-value";
import { PortfolioAvatar } from "./portfolio-avatar";
import { PortfolioBalanceLabel } from "./portfolio-balance-label";
import { PortfolioProfitLossLabel } from "./portfolio-profit-loss-label";

interface PortfolioBalanceHeadingProps {
  portfolio: PortfolioSummary;
  totalAmount: number;
  valueChange?: PortfolioValueChange;
}

export function PortfolioBalanceHeading({
  portfolio,
  totalAmount,
  valueChange,
}: PortfolioBalanceHeadingProps) {
  const { isBalanceVisible, toggleBalanceVisibility } = usePortfolioContext();

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <PortfolioAvatar size="small" portfolio={portfolio} />
        <span className="text-sm font-medium text-muted-foreground">
          {portfolio.name}
        </span>
        <Button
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
          <div className="flex items-center gap-1.5 text-xs">
            <DeltaBadge
              value={valueChange.amount}
              variant="pill"
              isMasked={!isBalanceVisible}
            >
              <PortfolioProfitLossLabel profitLoss={valueChange.amount} />
              {valueChange.percentage !== 0 ? (
                <>
                  <span>·</span>
                  <span>
                    {maskValue(
                      formatPercent(valueChange.percentage),
                      isBalanceVisible
                    )}
                  </span>
                </>
              ) : null}
            </DeltaBadge>
            <span className="text-muted-foreground">24h</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
