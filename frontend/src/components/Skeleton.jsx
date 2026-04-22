export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} />;
}

export function GigCardSkeleton() {
  return (
    <div className="card p-4 space-y-3">
      <Skeleton className="h-36 w-full" />
      <div className="flex items-center gap-2">
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <div className="flex justify-between pt-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-5 w-12" />
      </div>
    </div>
  );
}
