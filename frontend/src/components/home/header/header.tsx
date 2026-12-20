import { Link } from "react-router-dom";
import Authentication from "./authentication/authentication";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" aria-label="HodlHub">
          <BrandLogo />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Authentication />
        </div>
      </div>
    </header>
  );
}
