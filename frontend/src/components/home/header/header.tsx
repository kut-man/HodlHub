import { Link } from "react-router-dom";
import Logo from "./logo";
import Authentication from "./authentication/authentication";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="HodlHub">
          <Logo className="h-5 w-auto" aria-label="HodlHub" />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Authentication />
        </div>
      </div>
    </header>
  );
}
