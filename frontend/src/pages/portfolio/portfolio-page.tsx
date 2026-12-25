import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { PortfolioProvider } from "@/features/portfolios/components/portfolio-provider";
import { PortfolioContent } from "./components/portfolio-content";
import { PortfolioSidebar } from "./components/portfolio-sidebar";
import { PortfolioTopBar } from "./components/portfolio-top-bar";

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
        <PortfolioSidebar />
        <SidebarInset className="min-w-0">
          <PortfolioTopBar />
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-4 sm:p-6">
            <PortfolioContent />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </PortfolioProvider>
  );
}
