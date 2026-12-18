import { Skeleton } from "@tibeb-ui/ui";

export default function SkeletonCard() {
  return (
    <div aria-busy="true" className="w-full max-w-sm rounded-xl border bg-surface p-5">
      <span className="sr-only">Loading customer details…</span>
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-4 w-2/5" />
          <Skeleton className="h-3 w-3/5" />
        </div>
      </div>
      <div className="mt-5 grid gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </div>
  );
}
