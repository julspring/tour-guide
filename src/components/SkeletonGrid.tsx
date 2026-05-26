type SkeletonVariant = "country" | "weather" | "meals";

interface SkeletonGridProps {
  variant: SkeletonVariant;
}

function Pulse({ className }: { className: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gray-200/80 ${className}`}
      aria-hidden
    />
  );
}

function CountrySkeleton() {
  return (
    <div className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Pulse className="h-20 w-32 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-3">
          <Pulse className="h-8 w-2/3" />
          <Pulse className="h-4 w-full" />
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Pulse key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function WeatherSkeleton() {
  return (
    <div className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5">
      <Pulse className="mb-4 h-5 w-32" />
      <div className="flex items-center gap-6">
        <Pulse className="h-16 w-16 rounded-full" />
        <div className="flex-1 space-y-2">
          <Pulse className="h-10 w-24" />
          <Pulse className="h-4 w-40" />
          <Pulse className="h-4 w-28" />
        </div>
      </div>
    </div>
  );
}

function MealsSkeleton() {
  return (
    <div className="glass-panel rounded-[2rem] p-6 shadow-xl shadow-black/5">
      <Pulse className="mb-6 h-5 w-48" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-white/80">
            <Pulse className="aspect-[4/3] w-full rounded-none" />
            <div className="p-3">
              <Pulse className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SkeletonGrid({ variant }: SkeletonGridProps) {
  if (variant === "country") return <CountrySkeleton />;
  if (variant === "weather") return <WeatherSkeleton />;
  return <MealsSkeleton />;
}
