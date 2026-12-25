import { lazy, Suspense } from "react";
import Home from "@/pages/home/home-page";
import RouteError from "@/pages/route-error/route-error-page";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthProvider from "@/features/auth/components/auth-provider";
import ProtectedRoute from "@/features/auth/components/protected-route";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/shared/error-boundary";
import { PageLoader } from "@/components/shared/page-loader";
import { ThemeProvider } from "next-themes";

const Portfolio = lazy(() => import("@/pages/portfolio/portfolio-page"));

const router = createBrowserRouter([
  {
    path: "/",
    ErrorBoundary: RouteError,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "portfolio",
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <Portfolio />
            </Suspense>
          </ProtectedRoute>
        ),
      },
    ],
  },
]);

const queryClient = new QueryClient();

function App() {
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

export default App;
