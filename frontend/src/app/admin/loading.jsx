export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-7 w-40 rounded-xl bg-white/10" />
          <div className="h-4 w-64 rounded-lg bg-white/5" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-9 w-28 rounded-xl bg-white/10" />
          <div className="h-9 w-28 rounded-xl bg-white/10" />
          <div className="h-9 w-28 rounded-xl bg-amber-500/20" />
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          {/* Greeting Banner Skeleton */}
          <div className="admin-card rounded-2xl p-6 h-44 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-6 w-56 rounded-lg bg-white/10" />
              <div className="h-4 w-72 rounded-lg bg-white/5" />
            </div>
            <div className="h-9 w-36 rounded-xl bg-white/10" />
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="admin-card rounded-2xl p-4 h-28 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white/10" />
                  <div className="h-3 w-16 rounded bg-white/10" />
                </div>
                <div className="h-6 w-24 rounded-lg bg-white/10" />
              </div>
            ))}
          </div>

          {/* Tasks + Calendar Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="admin-card rounded-2xl p-5 h-72 space-y-4">
              <div className="h-4 w-28 rounded bg-white/10" />
              <div className="h-9 w-full rounded-xl bg-white/5" />
              <div className="space-y-2.5">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-10 rounded-xl bg-white/5" />
                ))}
              </div>
            </div>
            <div className="admin-card rounded-2xl p-5 h-72 space-y-4">
              <div className="h-4 w-28 rounded bg-white/10" />
              <div className="grid grid-cols-7 gap-2 pt-3">
                {[...Array(28)].map((_, i) => (
                  <div key={i} className="h-7 rounded-lg bg-white/5" />
                ))}
              </div>
            </div>
          </div>

          {/* Orders Table Skeleton */}
          <div className="admin-card rounded-2xl p-5 space-y-3">
            <div className="h-4 w-36 rounded bg-white/10" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-white/5" />
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-4 space-y-5">
          <div className="admin-card rounded-2xl p-5 h-96 flex flex-col items-center justify-between">
            <div className="w-full flex justify-between">
              <div className="h-4 w-24 rounded bg-white/10" />
              <div className="h-4 w-4 rounded bg-white/10" />
            </div>
            <div className="w-40 h-40 rounded-full border-8 border-white/10" />
            <div className="w-full space-y-2">
              <div className="h-10 rounded-xl bg-white/5" />
              <div className="h-10 rounded-xl bg-white/5" />
            </div>
          </div>

          <div className="admin-card rounded-2xl p-5 h-52 space-y-3">
            <div className="h-4 w-36 rounded bg-white/10" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-6 rounded-lg bg-white/5" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
