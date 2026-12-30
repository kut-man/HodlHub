import { BrandShortLogo } from "./brand-short-logo";

export function PageLoader() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <BrandShortLogo className="size-[45px] animate-pulse" />
    </div>
  );
}
