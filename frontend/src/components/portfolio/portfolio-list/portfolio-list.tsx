import { Link } from "react-router-dom";
import PortfolioDialog from "../portfolio-dialog/portfolio-dialog";
import PortfolioItem from "./portfolio-item";
import type { PortfolioListFields } from "../portfolio-dialog/portfolio-dialog-interfaces";
import { GlobalContext } from "@/pages/portfolio";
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
  SidebarSeparator,
} from "@/components/ui/sidebar";
import AccountActions from "./account-actions";

export interface PortfolioListProps {
  switchPortfolio: (portfolioValues: GlobalContext["portfolio"]) => void;
  data: PortfolioListFields[];
}

export default function PortfolioList({
  switchPortfolio,
  data,
}: PortfolioListProps) {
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
              <Link to="/">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  H
                </div>
                <span className="truncate text-sm font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
                  HodlHub
                </span>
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
              {data.map((portfolio) => (
                <PortfolioItem
                  onClick={switchPortfolio}
                  key={portfolio.id}
                  {...portfolio}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="px-2 group-data-[collapsible=icon]:hidden">
          <PortfolioDialog
            className="w-full justify-start text-muted-foreground hover:text-foreground"
            variant="ghost"
            size="sm"
          />
        </div>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />
      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <AccountActions />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
