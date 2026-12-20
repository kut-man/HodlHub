import BalanceLabel from "../performance-tiles/labels/balance-label";
import PortfolioIcon from "./portfolio-icon";
import type { PortfolioListFields } from "../portfolio-dialog/portfolio-dialog-interfaces";
import { useContext } from "react";
import { GlobalContext } from "@/pages/portfolio";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export default function PortfolioItem({
  id,
  color,
  avatar,
  name,
  totalAmount,
  onClick,
}: PortfolioListFields & {
  onClick: (portfolioValues: GlobalContext["portfolio"]) => void;
}) {
  const { portfolio } = useContext(GlobalContext);
  const isActive = id === portfolio?.id;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={name}
        onClick={() => onClick({ id, color, avatar, name })}
        className="h-10 gap-2.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
      >
        <PortfolioIcon size="small" color={color} avatar={avatar} />
        <span className="min-w-0 flex-1 truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
          {name}
        </span>
        <BalanceLabel
          className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums group-data-[collapsible=icon]:hidden"
          balance={totalAmount}
        />
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
