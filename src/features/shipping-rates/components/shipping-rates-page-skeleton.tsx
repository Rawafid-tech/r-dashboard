import { Skeleton } from "@/shared/components/ui";

export function ShippingRatesPageSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-10 w-full max-w-3xl" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60">
        <div className="border-b border-border/60 bg-muted/20 p-4">
          <Skeleton className="h-4 w-full" />
        </div>
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-border/40 p-4 last:border-b-0"
          >
            <Skeleton className="size-8 rounded-lg" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="ms-auto h-8 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
