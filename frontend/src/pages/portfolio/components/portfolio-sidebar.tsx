import { useState } from "react";
import { Link } from "react-router";
import { BrandLogo } from "@/components/shared/brand-logo";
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
import { AccountMenu } from "@/features/auth/components/account-menu";
import { PortfolioDialog } from "@/features/portfolios/components/portfolio-dialog";
import { PortfolioMenu } from "@/features/portfolios/components/portfolio-menu";
import { usePortfolio } from "@/features/portfolios/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { usePortfolios } from "@/features/portfolios/hooks/use-portfolios";

export function PortfolioSidebar() {
  const { portfolio: selectedPortfolio } = usePortfolioContext();
  const { data: portfolios = [], isPending } = usePortfolios();
  const { data: portfolioDetails } = usePortfolio(selectedPortfolio?.id);
  const { setOpenMobile } = useSidebar();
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
              <PortfolioMenu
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
              <AccountMenu />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>
      <PortfolioDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
    </>
  );
}
