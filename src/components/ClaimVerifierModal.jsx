import { useEffect, useRef } from 'react';
import { ArrowRight, BookOpen, Loader2, Search, ShieldCheck, X } from 'lucide-react';
import { EXAMPLE_PROMPTS } from '../hooks/useClaimCheck';
import { ResultBento } from './ResultBento';
import { ClaimLoadingCard } from './ClaimLoadingCard';
import { FallbackCard } from './FallbackCard';

const TAG_DOT = {
  'Common myth': 'bg-rose-500',
  'Needs context': 'bg-amber-500',
  'Supported by evidence': 'bg-emerald-500',
};

export function ClaimVerifierModal({
  isOpen,
  onClose,
  claims,
  inputValue,
  onChange,
  onSubmit,
  onClear,
  onExampleClick,
  result,
  isVerifying,
  readingLevel,
  onReadingLevelChange,
  onCopyQuestions,
  onSelectClaim,
  onOpenLibrary,
  hasSearched,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      inputRef.current?.focus();
      return;
    }
    onSubmit();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verifier-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#001324]/78 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide-up flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-[28px] border border-white/15 bg-gradient-to-br from-[#064A32] via-[#01263B] to-[#021C44] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="MedLens"
              className="h-9 w-9 rounded-xl bg-white object-contain p-0.5 shadow-sm"
            />
            <div>
              <h2
                id="verifier-title"
                className="font-serif text-lg font-medium tracking-tight text-white sm:text-xl"
              >
                MedLens Claim Verifier
              </h2>
              <p className="text-[11px] font-medium text-teal-200/80 sm:text-xs">
                Backed by NHS, WHO, CDC &amp; MedlinePlus consensus
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenLibrary}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Library</span>
              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]">
                {claims.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close claim verifier"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Workspace Body */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7">
          <form onSubmit={handleFormSubmit} role="search" aria-label="Check a health claim">
            <div className="search-shell flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/95 p-2 shadow-lg transition-all sm:flex-row sm:items-center sm:p-2.5">
              <div className="flex min-w-0 flex-1 items-center gap-3 pl-2.5 pr-1">
                <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <label htmlFor="medlens-modal-input" className="sr-only">
                  Ask any health question or paste a claim
                </label>
                <input
                  ref={inputRef}
                  id="medlens-modal-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Ask any health claim — e.g. 'Does cracking your knuckles give you arthritis?'"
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
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0E69CF] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-wait disabled:opacity-80"
              >
                {isVerifying ? (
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

            {/* 4 Instant Example Chips */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                Try an example
              </span>
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example.claimId}
                  type="button"
                  onClick={() => onExampleClick(example)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-white/90 transition hover:border-teal-300/60 hover:bg-white/20 hover:text-white"
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[example.tag] || 'bg-teal-400'}`}
                    aria-hidden="true"
                  />
                  <span>{example.label}</span>
                </button>
              ))}
            </div>
          </form>

          {/* Results Area */}
          <div className="mt-6">
            {hasSearched && result?.bestMatch && (
              <div className="-mx-4 sm:-mx-6">
                <ResultBento
                  result={result}
                  totalClaims={claims.length}
                  readingLevel={readingLevel}
                  onReadingLevelChange={onReadingLevelChange}
                  onCopyQuestions={onCopyQuestions}
                  onSelectClaim={onSelectClaim}
                  onOpenLibrary={onOpenLibrary}
                />
              </div>
            )}

            {hasSearched && !result?.bestMatch && isVerifying && (
              <div className="-mx-4 sm:-mx-6">
                <ClaimLoadingCard query={result?.query || inputValue} />
              </div>
            )}

            {hasSearched && !result?.bestMatch && !isVerifying && (
              <div className="-mx-4 sm:-mx-6">
                <FallbackCard
                  query={result?.query || inputValue}
                  onOpenLibrary={onOpenLibrary}
                  onSelectExample={(text) => onExampleClick({ label: text })}
                />
              </div>
            )}

            {!hasSearched && (
              <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-10 text-center text-white/80">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-teal-300/30 bg-teal-400/15 text-teal-200">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 font-serif text-xl font-medium text-white">
                  Instant facts for any health question
                </p>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
                  MedLens checks our curated local library first, then verifies new claims against
                  established NHS, WHO, CDC, and MedlinePlus public health consensus—complete with
                  3 reading levels and doctor questions.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
