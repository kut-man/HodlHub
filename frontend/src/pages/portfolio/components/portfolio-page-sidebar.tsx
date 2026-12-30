import { useState } from "react";
import { Link } from "react-router";
import { BrandLogo } from "@/components/shared/brand-logo";
import { BrandShortLogo } from "@/components/shared/brand-short-logo";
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
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuthContext } from "@/features/auth/hooks/use-auth-context";
import { PortfolioDialog } from "@/features/portfolio/components/portfolio-dialog";
import { PortfolioSwitcher } from "@/features/portfolio/components/portfolio-switcher";
import { usePortfolio } from "@/features/portfolio/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioList } from "@/features/portfolio/hooks/use-portfolio-list";
import { UserDialog } from "@/features/user/components/user-dialog";
import { PortfolioPageAccountMenu } from "./portfolio-page-account-menu";

export function PortfolioPageSidebar() {
  const { portfolio: selectedPortfolio } = usePortfolioContext();
  const { data: portfolios = [], isPending } = usePortfolioList();
  const { data: portfolioDetails } = usePortfolio(selectedPortfolio?.id);
  const { setOpenMobile } = useSidebar();
  const { user } = useAuthContext();
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const portfoliosWithLiveTotal = portfolios.map((portfolio) =>
    portfolio.id === portfolioDetails?.id
      ? { ...portfolio, totalAmount: portfolioDetails.totalAmount }
      : portfolio
  );

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="h-12 justify-center border-b border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                render={<Link to="/" aria-label="HodlHub" />}
                tooltip="HodlHub"
                className="relative group-data-[collapsible=icon]:p-0! [&_svg]:transition-opacity [&_svg]:duration-150"
              >
                <BrandLogo className="absolute left-2 h-[14px]! w-auto! group-data-[collapsible=icon]:opacity-0" />
                <BrandShortLogo className="absolute top-[4.5px] left-[4.5px] size-[22.5px]! opacity-0 group-data-[collapsible=icon]:opacity-100" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Portfolios</SidebarGroupLabel>
            <SidebarGroupContent>
              <PortfolioSwitcher
                portfolios={portfoliosWithLiveTotal}
                isPending={isPending}
                onCreateClick={() => {
                  setOpenMobile(false);
                  setIsCreateDialogOpen(true);
                }}
              />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarSeparator className="mx-0" />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <PortfolioPageAccountMenu
                user={user}
                onSettingsClick={() => {
                  setOpenMobile(false);
                  setIsUserDialogOpen(true);
                }}
              />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
      <PortfolioDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
      <UserDialog
        open={isUserDialogOpen}
        onOpenChange={setIsUserDialogOpen}
        user={user}
      />
    </>
  );
}
