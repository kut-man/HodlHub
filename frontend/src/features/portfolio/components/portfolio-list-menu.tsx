import { Plus } from "lucide-react";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
} from "@/components/ui/sidebar";
import type { PortfolioSummary } from "@/features/portfolio/types";
import { PortfolioListMenuItem } from "./portfolio-list-menu-item";

interface PortfolioListMenuProps {
  portfolios: PortfolioSummary[];
  isPending: boolean;
  onCreateClick: () => void;
}

export function PortfolioListMenu({
  portfolios,
  isPending,
  onCreateClick,
}: PortfolioListMenuProps) {
  return (
    <SidebarMenu className="gap-1">
      {isPending ? (
        [1, 2, 3].map((item) => (
          <SidebarMenuItem key={item}>
            <SidebarMenuSkeleton
              showIcon
              className="overflow-hidden group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-1 [&_[data-sidebar=menu-skeleton-icon]]:size-6 [&_[data-sidebar=menu-skeleton-icon]]:shrink-0 [&_[data-sidebar=menu-skeleton-icon]]:rounded-full [&_[data-sidebar=menu-skeleton-text]]:transition-opacity [&_[data-sidebar=menu-skeleton-text]]:duration-150 [&_[data-sidebar=menu-skeleton-text]]:group-data-[collapsible=icon]:opacity-0"
            />
          </SidebarMenuItem>
        ))
      ) : (
        <>
          {portfolios.map((portfolio) => (
            <PortfolioListMenuItem key={portfolio.id} portfolio={portfolio} />
          ))}
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Create Portfolio"
              onClick={onCreateClick}
              className="text-muted-foreground group-data-[collapsible=icon]:p-1! hover:text-foreground"
            >
              <span className="flex size-6 shrink-0 items-center justify-center">
                <Plus />
              </span>
              <span className="transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0">
                Create Portfolio
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </>
      )}
    </SidebarMenu>
  );
}
