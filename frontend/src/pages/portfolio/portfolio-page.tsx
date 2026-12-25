import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { PortfolioProvider } from "@/features/portfolio/components/portfolio-provider";
import { PortfolioPageContent } from "@/pages/portfolio/components/portfolio-page-content";
import { PortfolioPageSidebar } from "@/pages/portfolio/components/portfolio-page-sidebar";
import { PortfolioPageTopBar } from "@/pages/portfolio/components/portfolio-page-top-bar";

function getDefaultSidebarOpen() {
  const sidebarCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("sidebar_state="));
  return sidebarCookie ? sidebarCookie.split("=")[1] === "true" : true;
}

export function PortfolioPage() {
  return (
    <PortfolioProvider>
      <SidebarProvider defaultOpen={getDefaultSidebarOpen()}>
        <PortfolioPageSidebar />
        <SidebarInset className="min-w-0">
          <PortfolioPageTopBar />
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
            <PortfolioPageContent />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </PortfolioProvider>
  );
}
