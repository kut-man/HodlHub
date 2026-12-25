import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortfolioContext } from "@/features/portfolios/hooks/use-portfolio-context";
import { usePortfolios } from "@/features/portfolios/hooks/use-portfolios";

export function PortfolioTopBar() {
  const { portfolio } = usePortfolioContext();
  const { isPending } = usePortfolios();

  return (
    <AppHeader>
      <AppHeaderGroup>
        <SidebarTrigger />
        <Separator
          orientation="vertical"
          className="h-4 data-vertical:self-center"
        />
        {isPending ? (
          <Skeleton className="h-4 w-28" />
        ) : (
          <span className="truncate text-sm font-medium text-muted-foreground">
            {portfolio?.name ?? "Portfolios"}
          </span>
        )}
      </AppHeaderGroup>
      <AppHeaderGroup>
        <ThemeToggle />
      </AppHeaderGroup>
    </AppHeader>
  );
}
