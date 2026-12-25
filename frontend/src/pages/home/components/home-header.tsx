import { Link } from "react-router";
import Authentication from "@/features/auth/components/auth-buttons";
import { AppHeader, AppHeaderGroup } from "@/components/shared/app-header";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function Header() {
  return (
    <AppHeader>
      <Link to="/" aria-label="HodlHub" className="flex items-center">
        <BrandLogo />
      </Link>
      <AppHeaderGroup>
        <ThemeToggle />
        <Authentication />
      </AppHeaderGroup>
    </AppHeader>
  );
}
