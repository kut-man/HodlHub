import { useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import PortfolioDialog from "@/features/portfolios/components/portfolio-dialog";
import PortfolioItem from "@/features/portfolios/components/portfolio-menu-item";
import type { PortfolioListFields } from "@/features/portfolios/types";
import type { PortfolioContextValue } from "@/features/portfolios/context";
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
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { BrandLogo } from "@/components/shared/brand-logo";
import AccountActions from "@/features/auth/components/account-menu";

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
  const { setOpenMobile } = useSidebar();

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-12 justify-center border-b border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                tooltip="HodlHub"
                className="group-data-[collapsible=icon]:p-1!"
              >
                <Link to="/" aria-label="HodlHub">
                  <BrandLogo className="gap-2 [&_span:last-child]:transition-opacity [&_span:last-child]:duration-150 [&_span:last-child]:group-data-[collapsible=icon]:opacity-0" />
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
                        className="overflow-hidden group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-1 [&_[data-sidebar=menu-skeleton-icon]]:size-6 [&_[data-sidebar=menu-skeleton-icon]]:shrink-0 [&_[data-sidebar=menu-skeleton-icon]]:rounded-full [&_[data-sidebar=menu-skeleton-text]]:transition-opacity [&_[data-sidebar=menu-skeleton-text]]:duration-150 [&_[data-sidebar=menu-skeleton-text]]:group-data-[collapsible=icon]:opacity-0"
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
                        onClick={() => {
                          setOpenMobile(false);
                          setCreateOpen(true);
                        }}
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
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator className="mx-0" />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <AccountActions />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <PortfolioDialog open={createOpen} onOpenChange={setCreateOpen} />
    </>
  );
}
