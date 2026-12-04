"use client";

export default function Spinner() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Loading weather data">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl space-y-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2.5">
              <div className="h-7 w-44 rounded-lg bg-white/10" />
              <div className="h-4 w-32 rounded-lg bg-white/10" />
            </div>
            <div className="h-14 w-14 rounded-2xl bg-white/10" />
          </div>
          <div className="flex items-end gap-6">
            <div className="h-20 w-36 rounded-2xl bg-white/10" />
            <div className="space-y-2 pb-2">
              <div className="h-4 w-24 rounded bg-white/10" />
              <div className="h-4 w-32 rounded bg-white/10" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 rounded-2xl bg-white/[0.06]" />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl space-y-4">
          <div className="h-6 w-36 rounded-lg bg-white/10" />
          <div className="h-56 w-full rounded-2xl bg-white/[0.06]" />
          <div className="space-y-2.5 pt-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-9 rounded-xl bg-white/[0.06]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
