import { Skeleton } from "@/components/ui/skeleton";

export function PortfolioContentSkeleton() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-7" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Skeleton className="h-8 w-44 sm:h-9" />
            <Skeleton className="h-6 w-32 rounded-full" />
          </div>
        </div>
        {/* actions */}
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton className="mr-1 hidden h-5 w-20 rounded-full md:block" />
          <Skeleton className="h-7 w-34 rounded-lg" />
          <Skeleton className="size-7 rounded-lg" />
        </div>
      </div>
      {/* insights */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            className="h-27 w-full rounded-xl ring-1 ring-foreground/10"
          />
        ))}
      </div>
      {/* charts */}
      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
        <Skeleton className="h-89.5 w-full rounded-xl ring-1 ring-foreground/10 lg:col-span-2" />
        <Skeleton className="h-89.5 w-full rounded-xl ring-1 ring-foreground/10 max-lg:hidden" />
      </div>
      {/* table */}
      <Skeleton className="h-64 w-full rounded-xl ring-1 ring-foreground/10" />
    </div>
  );
}
