import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import type { PortfolioSummary } from "@/features/portfolio/types";
import { PortfolioAvatar } from "./portfolio-avatar";
import { PortfolioBalanceLabel } from "./portfolio-balance-label";

interface PortfolioListMenuItemProps {
  portfolio: PortfolioSummary;
}

export function PortfolioListMenuItem({
  portfolio,
}: PortfolioListMenuItemProps) {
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
        <PortfolioAvatar size="small" portfolio={portfolio} />
        <div className="flex min-w-0 flex-1 items-center gap-2 transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0">
          <span className="truncate font-medium">{portfolio.name}</span>
          <PortfolioBalanceLabel
            className="ml-auto shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
            balance={portfolio.totalAmount}
          />
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
