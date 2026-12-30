import { BrandShortLogo } from "./brand-short-logo";

// index.html shows the same logo before the app starts. All its animations count
// from the moment the page opened, so the change to this one is invisible.
function syncAnimations(logo: SVGSVGElement | null) {
  logo?.getAnimations({ subtree: true }).forEach((animation) => {
    animation.startTime = 0;
  });
}

export function PageLoader() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
      <BrandShortLogo
        ref={syncAnimations}
        className="size-12 animate-brand-letters"
      />
    </div>
  );
}
