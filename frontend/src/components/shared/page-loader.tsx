import { Skeleton } from "@/components/ui/skeleton";

export function PageLoader() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}
