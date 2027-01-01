import { Loader2 } from 'lucide-react';

export function ClaimLoadingCard({ query }) {
  return (
    <section
      aria-label="Verifying health claim"
      aria-live="polite"
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-4 sm:px-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-300" aria-hidden="true" />
          <p className="text-xs font-medium text-slate-300 sm:text-sm">
            Verifying public health consensus for{' '}
            <span className="font-semibold text-emerald-300">“{query}”</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-300">
          {['NHS', 'WHO', 'CDC', 'MedlinePlus'].map((source) => (
            <span
              key={source}
              className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5"
            >
              {source}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-400/80 to-sky-400/80"
          />

          <div className="animate-pulse">
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-28 rounded-full bg-white/15" />
              <div className="h-4 w-20 rounded-full bg-white/10" />
            </div>

            <div className="mt-5 h-9 w-3/4 rounded-xl bg-white/15" />
            <div className="mt-2.5 h-4 w-56 rounded-md bg-white/10" />

            <div className="mt-7 grid h-12 grid-cols-3 gap-1 rounded-2xl border border-white/15 bg-white/10 p-1">
              <div className="rounded-xl bg-emerald-400/40" />
              <div className="rounded-xl bg-transparent" />
              <div className="rounded-xl bg-transparent" />
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
              <div className="h-4 w-full rounded bg-white/15" />
              <div className="h-4 w-11/12 rounded bg-white/15" />
              <div className="h-4 w-10/12 rounded bg-white/10" />
              <div className="h-4 w-3/5 rounded bg-white/10" />
            </div>
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
          <div className="animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-3 w-28 rounded bg-white/15" />
              <div className="h-6 w-16 rounded-full bg-sky-400/15" />
            </div>
            <div className="mt-5 h-6 w-4/5 rounded-lg bg-white/15" />
            <div className="mt-3 h-3.5 w-full rounded bg-white/10" />
            <div className="mt-2 h-3.5 w-5/6 rounded bg-white/10" />
          </div>
          <div className="mt-8 h-12 w-full animate-pulse rounded-full bg-emerald-400/20" />
        </div>
      </div>
    </section>
  );
}
