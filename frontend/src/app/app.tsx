import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { PageLoader } from "@/components/shared/page-loader";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import { ProtectedRoute } from "@/features/auth/components/protected-route";
import { HomePage } from "@/pages/home/home-page";
import { RouteErrorPage } from "@/pages/route-error/route-error-page";

const PortfolioPage = lazy(() =>
  import("@/pages/portfolio/portfolio-page").then((module) => ({
    default: module.PortfolioPage,
  }))
);

const router = createBrowserRouter([
  {
    path: "/",
    ErrorBoundary: RouteErrorPage,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "portfolio",
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <PortfolioPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

const queryClient = new QueryClient();

export function App() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ErrorBoundary>
        <TooltipProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <RouterProvider router={router} />
            </AuthProvider>
            <Toaster position="bottom-left" />
          </QueryClientProvider>
        </TooltipProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
