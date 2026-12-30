import { Link } from "react-router";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AuthButtons } from "@/features/auth/components/auth-buttons";
import type { AuthTab } from "@/features/auth/types";

interface HomePageHeaderProps {
  onAuthClick: (tab: AuthTab) => void;
}

export function HomePageHeader({ onAuthClick }: HomePageHeaderProps) {
  return (
    <AppHeader>
      <Link to="/" aria-label="HodlHub" className="flex items-center">
        <BrandLogo className="h-[14px]" />
      </Link>
      <AppHeaderGroup>
        <ThemeToggle />
        <AuthButtons onAuthClick={onAuthClick} />
      </AppHeaderGroup>
    </AppHeader>
  );
}
