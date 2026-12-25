import BalanceLabel from "../performance-tiles/labels/balance-label";
import PortfolioIcon from "./portfolio-icon";
import type { PortfolioListFields } from "../portfolio-dialog/portfolio-dialog-interfaces";
import {
  usePortfolioContext,
  type PortfolioContextValue,
} from "@/lib/portfolio-context";
import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export default function PortfolioItem({
  id,
  color,
  avatar,
  name,
  totalAmount,
  onClick,
}: PortfolioListFields & {
  onClick: (portfolioValues: PortfolioContextValue["portfolio"]) => void;
}) {
  const { portfolio } = usePortfolioContext();
  const { setOpenMobile } = useSidebar();
  const isActive = id === portfolio?.id;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={name}
        onClick={() => {
          onClick({ id, color, avatar, name });
          setOpenMobile(false);
        }}
        className="group-data-[collapsible=icon]:p-1!"
      >
        <PortfolioIcon size="small" color={color} avatar={avatar} />
        <div className="flex min-w-0 flex-1 items-center gap-2 transition-opacity duration-150 group-data-[collapsible=icon]:opacity-0">
          <span className="truncate font-medium">{name}</span>
          <BalanceLabel
            className="ml-auto shrink-0 text-xs font-normal text-muted-foreground tabular-nums"
            balance={totalAmount}
          />
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
