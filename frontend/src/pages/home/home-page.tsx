import { useState } from "react";
import { ArrowRight, EyeOff, Layers, LineChart } from "lucide-react";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { useAuthContext } from "@/features/auth/hooks/use-auth-context";
import type { AuthTab } from "@/features/auth/types";
import { HomePageFooter } from "@/pages/home/components/home-page-footer";
import { HomePageHeader } from "@/pages/home/components/home-page-header";
import { HomePagePreview } from "@/pages/home/components/home-page-preview";

const FEATURES = [
  {
    icon: Layers,
    title: "Multiple Portfolios",
    description:
      "Separate cold storage, active trading, and long-term positions with clean per-portfolio breakdowns.",
  },
  {
    icon: LineChart,
    title: "Real-Time P&L & History",
    description:
      "Track net worth across time intervals alongside allocation charts, average buy price, and unrealized P&L.",
  },
  {
    icon: EyeOff,
    title: "One-Click Privacy Mode",
    description:
      "Mask balances, quantities, and chart axes instantly whenever you share your screen or check prices in public.",
  },
];

export function HomePage() {
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const { isLoggedIn } = useAuthContext();
  const navigate = useNavigate();

  const openAuthDialog = (tab: AuthTab) => {
    setAuthTab(tab);
    setIsAuthDialogOpen(true);
  };

  return (
    <GoogleReCaptchaProvider
      reCaptchaKey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
    >
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <HomePageHeader onAuthClick={openAuthDialog} />

        <main className="flex-1">
          <section className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-24 sm:pb-20">
            <Badge variant="outline" className="mb-6 font-normal">
              Crypto Portfolio Tracker
            </Badge>

            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Crypto tracking, without the noise.
            </h1>

            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Monitor balances, cost basis, allocation, and historical
              performance across all your portfolios in one fast,
              distraction-free workspace.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={() =>
                  isLoggedIn
                    ? navigate("/portfolio")
                    : openAuthDialog("registration")
                }
              >
                {isLoggedIn ? "Open Portfolio" : "Get Started"}
                <ArrowRight data-icon="inline-end" />
              </Button>
              {!isLoggedIn ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => openAuthDialog("login")}
                >
                  Log In
                </Button>
              ) : null}
            </div>
          </section>

          <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-24">
            <HomePagePreview />
          </section>

          <section className="border-t border-border bg-muted/30">
            <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-16 sm:px-6 md:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <Card key={title} className="py-5">
                  <CardContent className="flex flex-col gap-3 px-5">
                    <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                      <Icon className="size-4" />
                    </div>
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </main>

        <HomePageFooter />
        <AuthDialog
          open={isAuthDialogOpen}
          onOpenChange={setIsAuthDialogOpen}
          tab={authTab}
          onTabChange={setAuthTab}
        />
      </div>
    </GoogleReCaptchaProvider>
  );
}
