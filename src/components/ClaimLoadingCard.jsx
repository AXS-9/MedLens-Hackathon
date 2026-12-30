import { Loader2 } from 'lucide-react';

export function ClaimLoadingCard({ query }) {
  return (
    <section
      aria-label="Verifying health claim"
      aria-live="polite"
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      {/* Top status bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <Loader2
            className="h-4 w-4 animate-spin text-[#0D9488]"
            aria-hidden="true"
          />
          <p className="text-xs font-semibold text-slate-700 sm:text-sm">
            Verifying public health consensus for{' '}
            <span className="text-[#0D9488]">“{query}”</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500">
          {['NHS', 'WHO', 'CDC', 'MedlinePlus'].map((source) => (
            <span
              key={source}
              className="rounded-full border border-slate-200/80 bg-white/80 px-2.5 py-0.5"
            >
              {source}
            </span>
          ))}
        </div>
      </div>

      {/* Matching Bento Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Primary verdict card skeleton */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D9488] via-teal-400 to-[#2563EB]"
          />

          <div className="animate-pulse">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-7 w-32 rounded-full bg-slate-200/90" />
                <div className="h-7 w-24 rounded-full bg-slate-100" />
              </div>
              <div className="h-8 w-28 rounded-full bg-blue-50" />
            </div>

            <div className="mt-5 h-8 w-3/4 rounded-xl bg-slate-200/90" />
            <div className="mt-2.5 h-4 w-56 rounded-md bg-slate-100" />

            {/* Reading level slider placeholder */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between">
                <div className="h-3 w-24 rounded bg-slate-200/70" />
                <div className="h-3 w-20 rounded bg-teal-100" />
              </div>
              <div className="grid h-13 grid-cols-3 gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/90 p-1">
                <div className="rounded-xl bg-white shadow-xs" />
                <div className="rounded-xl bg-transparent" />
                <div className="rounded-xl bg-transparent" />
              </div>
            </div>

            {/* Explanation box skeleton */}
            <div className="mt-5 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-5 sm:p-6">
              <div className="h-4 w-full rounded bg-slate-200/80" />
              <div className="h-4 w-11/12 rounded bg-slate-200/80" />
              <div className="h-4 w-10/12 rounded bg-slate-200/75" />
              <div className="h-4 w-3/5 rounded bg-slate-200/60" />
            </div>
          </div>
        </div>

        {/* Right sidebar source skeleton */}
        <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-4">
          <div className="glass-card flex flex-1 flex-col justify-between rounded-3xl p-6">
            <div className="animate-pulse">
              <div className="flex items-center justify-between">
                <div className="h-3 w-28 rounded bg-slate-200/80" />
                <div className="h-6 w-16 rounded-lg bg-blue-50" />
              </div>
              <div className="mt-4 h-6 w-4/5 rounded-lg bg-slate-200/90" />
              <div className="mt-3 h-3.5 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3.5 w-5/6 rounded bg-slate-100" />
            </div>
            <div className="mt-6 h-12 w-full animate-pulse rounded-xl bg-slate-200/80" />
          </div>

          <div className="glass-card grid grid-cols-2 gap-3 rounded-3xl p-5">
            <div className="animate-pulse rounded-2xl bg-slate-50 p-3.5">
              <div className="h-2.5 w-16 rounded bg-slate-200/70" />
              <div className="mt-2 h-4 w-20 rounded bg-slate-200/90" />
            </div>
            <div className="animate-pulse rounded-2xl bg-slate-50 p-3.5">
              <div className="h-2.5 w-14 rounded bg-slate-200/70" />
              <div className="mt-2 h-4 w-24 rounded bg-slate-200/90" />
            </div>
          </div>
        </div>

        {/* Ask Your Doctor skeleton */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-12">
          <div className="animate-pulse">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-teal-50" />
                <div className="space-y-2">
                  <div className="h-5 w-36 rounded bg-slate-200/90" />
                  <div className="h-3 w-52 rounded bg-slate-100" />
                </div>
              </div>
              <div className="hidden h-10 w-32 rounded-xl bg-slate-100 sm:block" />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="rounded-2xl border border-slate-200/75 bg-white/80 p-4"
                >
                  <div className="h-3.5 w-full rounded bg-slate-200/75" />
                  <div className="mt-2 h-3.5 w-4/5 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
