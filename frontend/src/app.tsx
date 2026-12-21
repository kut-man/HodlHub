import Home from "./pages/home";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AuthProvider from "./lib/auth-context-provider";
import ProtectedRoute from "./lib/protected-route";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { ErrorBoundary } from "./components/shared/error-boundary";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { ThemeProvider } from "next-themes";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "portfolio",
    HydrateFallback: () => null,
    lazy: async () => {
      const { default: Portfolio } = await import("./pages/portfolio");
      return {
        Component: () => (
          <ProtectedRoute>
            <Portfolio />
          </ProtectedRoute>
        ),
      };
    },
  },
]);

const queryClient = new QueryClient();

function App() {
  return (
    <ErrorBoundary>
      <GoogleReCaptchaProvider
        reCaptchaKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <QueryClientProvider client={queryClient}>
              <AuthProvider>
                <RouterProvider router={router} />
                <Toaster position="bottom-left" />
              </AuthProvider>
            </QueryClientProvider>
          </TooltipProvider>
        </ThemeProvider>
      </GoogleReCaptchaProvider>
    </ErrorBoundary>
  );
}

export default App;
