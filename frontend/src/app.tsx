import { lazy, Suspense } from "react";
import Home from "./pages/home";
import RouteError from "./pages/route-error";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthProvider from "./lib/auth-context-provider";
import ProtectedRoute from "./lib/protected-route";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { ErrorBoundary } from "./components/shared/error-boundary";
import { PageLoader } from "./components/shared/page-loader";
import { ThemeProvider } from "next-themes";

const Portfolio = lazy(() => import("./pages/portfolio"));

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
