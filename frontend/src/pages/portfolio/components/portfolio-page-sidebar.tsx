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
import { AuthMenu } from "@/features/auth/components/auth-menu";
import { PortfolioDialog } from "@/features/portfolio/components/portfolio-dialog";
import { PortfolioListMenu } from "@/features/portfolio/components/portfolio-list-menu";
import { usePortfolio } from "@/features/portfolio/hooks/use-portfolio";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioList } from "@/features/portfolio/hooks/use-portfolio-list";

export function PortfolioPageSidebar() {
  const { portfolio: selectedPortfolio } = usePortfolioContext();
  const { data: portfolios = [], isPending } = usePortfolioList();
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
              <PortfolioListMenu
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
              <AuthMenu />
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
