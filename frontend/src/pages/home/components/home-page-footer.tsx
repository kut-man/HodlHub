import { BrandLogo } from "@/components/shared/brand-logo";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/kut-man",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/kutman-eshenkulov/",
  },
];

export function HomePageFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <BrandLogo className="h-[14px]" />
          <span className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} HodlHub
          </span>
        </div>
        <nav className="flex items-center gap-6">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
