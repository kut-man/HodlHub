import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import type { PortfolioSummary } from "@/features/portfolios/types";
import { BalanceLabel } from "./balance-label";
import { PortfolioAvatar } from "./portfolio-avatar";

interface PortfolioMenuItemProps {
  portfolio: PortfolioSummary;
}

export function PortfolioMenuItem({ portfolio }: PortfolioMenuItemProps) {
  const { portfolio: selectedPortfolio, selectPortfolio } =
    usePortfolioContext();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={portfolio.id === selectedPortfolio?.id}
        tooltip={portfolio.name}
        onClick={() => {
          selectPortfolio(portfolio.id);
          setOpenMobile(false);
        }}
        className="group-data-[collapsible=icon]:p-1!"
      >
        <PortfolioAvatar size="small" icon={portfolio} />
        <div className="flex min-w-0 flex-1 items-center gap-2 transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0">
          <span className="truncate font-medium">{portfolio.name}</span>
          <BalanceLabel
            className="ml-auto shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
            balance={portfolio.totalAmount}
          />
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
