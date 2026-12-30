import { useRef } from 'react';
import { ArrowRight, Loader2, Search, Sparkles, X } from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../hooks/useClaimCheck';

const TAG_DOT = {
  'Common myth': 'bg-rose-500',
  'Needs context': 'bg-amber-500',
  'Supported by evidence': 'bg-emerald-500',
};

export function HeroSearch({
  inputValue,
  onChange,
  onSubmit,
  onClear,
  onExampleClick,
  hasSearched,
  isSearching = false,
}) {
  const inputRef = useRef(null);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      inputRef.current?.focus();
      return;
    }
    onSubmit();
  };

  return (
    <section
      className={`mx-auto max-w-4xl px-4 transition-all duration-300 sm:px-6 ${
        hasSearched ? 'pt-8 pb-6 sm:pt-10 sm:pb-8' : 'pt-12 pb-10 sm:pt-20 sm:pb-14'
      }`}
    >
      <div className="text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-xs backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
          <span>Backed by NHS, WHO, CDC &amp; MedlinePlus</span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-[-0.035em] text-slate-900 sm:text-6xl">
          Med
          <span className="bg-gradient-to-r from-[#0D9488] to-[#2563EB] bg-clip-text text-transparent">
            Lens
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-lg font-medium leading-[1.35] tracking-[-0.015em] text-slate-600 sm:text-2xl">
          <span className="block text-slate-900">Ditch health myths.</span>
          <span className="block text-slate-700">Read trusted easy facts.</span>
          <span className="block bg-gradient-to-r from-[#0D9488] to-[#2563EB] bg-clip-text font-semibold text-transparent">
            Ask doctors better.
          </span>
        </p>
      </div>

      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="Check a health claim"
        className="mx-auto mt-8 max-w-3xl sm:mt-10"
      >
        <div className="search-shell glass-card flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 transition-all duration-200 sm:flex-row sm:items-center sm:p-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3 pl-2.5 pr-1">
            <Search
              className="h-5 w-5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="claim-input" className="sr-only">
              Paste or type a health claim to check
            </label>
            <input
              ref={inputRef}
              id="claim-input"
              type="text"
              value={inputValue}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Paste a headline or ask e.g. 'Does vitamin C prevent colds?'"
              className="w-full min-w-0 bg-transparent py-2.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
              autoComplete="off"
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => {
                  onClear();
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0F766E] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-teal-700/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-[#0F766E] hover:to-[#115E59] hover:shadow-md hover:shadow-teal-700/25 active:translate-y-0 disabled:cursor-wait disabled:opacity-80 sm:text-[15px]"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Checking…</span>
              </>
            ) : (
              <>
                <span>Check Claim</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {/* 4 Clickable Example Chips */}
        <div className="mt-4 flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Try an example
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {EXAMPLE_PROMPTS.map((example) => (
              <button
                key={example.claimId}
                type="button"
                onClick={() => onExampleClick(example)}
                className="group inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-white hover:text-slate-900 hover:shadow-sm sm:text-[13px]"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[example.tag] || 'bg-teal-500'}`}
                  aria-hidden="true"
                />
                <span>{example.label}</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
