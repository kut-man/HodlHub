import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioList } from "@/features/portfolio/hooks/use-portfolio-list";

export function PortfolioPageTopBar() {
  const { portfolio } = usePortfolioContext();
  const { isPending } = usePortfolioList();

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
