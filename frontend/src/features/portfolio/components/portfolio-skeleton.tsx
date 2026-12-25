import { Skeleton } from "@/components/ui/skeleton";

const cardClassName = "rounded-xl ring-1 ring-foreground/10";

export function PortfolioSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-7" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-8 w-44 sm:h-9" />
            <Skeleton className="h-5 w-36 rounded-full" />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton className="mr-1 hidden h-5 w-20 rounded-full md:block" />
          <Skeleton className="h-7 w-34 rounded-lg" />
          <Skeleton className="size-7 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton className={`h-25.5 ${cardClassName}`} />
        <Skeleton className={`h-25.5 ${cardClassName}`} />
        <Skeleton className={`h-25.5 ${cardClassName}`} />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className={`h-89.5 lg:col-span-2 ${cardClassName}`} />
        <Skeleton className={`h-89.5 max-lg:hidden ${cardClassName}`} />
      </div>
      <Skeleton className={`h-64 ${cardClassName}`} />
    </div>
  );
}
