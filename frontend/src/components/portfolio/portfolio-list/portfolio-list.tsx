import { useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import PortfolioDialog from "../portfolio-dialog/portfolio-dialog";
import PortfolioItem from "./portfolio-item";
import type { PortfolioListFields } from "../portfolio-dialog/portfolio-dialog-interfaces";
import type { PortfolioContextValue } from "@/lib/portfolio-context";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { BrandLogo } from "@/components/shared/brand-logo";
import AccountActions from "./account-actions";

export interface PortfolioListProps {
  switchPortfolio: (
    portfolioValues: PortfolioContextValue["portfolio"]
  ) => void;
  data: PortfolioListFields[];
  isLoading?: boolean;
}

export default function PortfolioList({
  switchPortfolio,
  data,
  isLoading = false,
}: PortfolioListProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-12 justify-center border-b border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="HodlHub"
              className="h-8 gap-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <Link to="/" aria-label="HodlHub">
                <BrandLogo className="group-data-[collapsible=icon]:gap-0 [&_span:last-child]:group-data-[collapsible=icon]:hidden" />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Portfolios</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {isLoading ? (
                [1, 2, 3].map((item) => (
                  <SidebarMenuItem key={item}>
                    <SidebarMenuSkeleton
                      showIcon
                      className="h-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 [&_[data-sidebar=menu-skeleton-text]]:group-data-[collapsible=icon]:hidden"
                    />
                  </SidebarMenuItem>
                ))
              ) : (
                <>
                  {data.map((portfolio) => (
                    <PortfolioItem
                      onClick={switchPortfolio}
                      key={portfolio.id}
                      {...portfolio}
                    />
                  ))}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip="Create Portfolio"
                      onClick={() => setCreateOpen(true)}
                      className="h-9 gap-2.5 text-muted-foreground hover:text-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                    >
                      <Plus />
                      <span className="truncate text-sm group-data-[collapsible=icon]:hidden">
                        Create Portfolio
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />
      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <AccountActions />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <PortfolioDialog open={createOpen} onOpenChange={setCreateOpen} />
    </Sidebar>
  );
}
