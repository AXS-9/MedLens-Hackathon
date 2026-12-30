import { BookOpen, ShieldCheck } from 'lucide-react';

export function Header({ totalClaims, onOpenLibrary, onReset }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onReset}
          className="group flex items-center gap-2.5 rounded-xl pr-2 text-left transition focus-visible:outline-2 focus-visible:outline-teal-600"
          aria-label="MedLens home"
        >
          <img
            src="/logo.png"
            alt="MedLens logo"
            className="h-9 w-9 shrink-0 rounded-xl bg-white object-contain p-0.5 shadow-xs ring-1 ring-slate-200/80 transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10"
          />
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-tight text-slate-900">
              Med<span className="text-[#0D9488]">Lens</span>
            </span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-slate-500 sm:inline">
              Public Health Verifier
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1.5 text-xs font-medium text-emerald-800 md:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Private • Verified Sources</span>
          </div>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:text-teal-800 hover:shadow-sm sm:text-sm"
          >
            <BookOpen className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
            <span>Claim Library</span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {totalClaims}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
