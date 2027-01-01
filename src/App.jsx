import { useRef, useEffect } from 'react';
import {
  ArrowRight,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { useClaimCheck, EXAMPLE_PROMPTS } from './hooks/useClaimCheck';
import { ResultBento } from './components/ResultBento';
import { ClaimLoadingCard } from './components/ClaimLoadingCard';
import { FallbackCard } from './components/FallbackCard';
import { ClaimsLibraryModal } from './components/ClaimsLibraryModal';
import { Toast } from './components/Toast';
import { useState, useCallback } from 'react';

const TAG_DOT = {
  'Common myth': 'bg-rose-400',
  'Needs context': 'bg-amber-400',
  'Supported by evidence': 'bg-emerald-400',
};

function MedLensCenterMark() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="h-8 w-8">
      <path
        d="M5 18.5C11.2 18.5 14.5 14.6 14.5 8V6H19.5V10.5C19.5 17.8 14.5 23.2 6.8 23.5H5V18.5Z"
        fill="#6DF037"
      />
      <rect x="20" y="13" width="6.5" height="6.5" rx="1.6" fill="#00D2B8" />
      <path
        d="M17 20.5H27C27 25.8 23.4 29.8 18.2 30H17V20.5Z"
        fill="#0D8EF2"
      />
    </svg>
  );
}

export default function App() {
  const {
    claims,
    inputValue,
    setInputValue,
    result,
    isVerifying,
    readingLevel,
    setReadingLevel,
    hasSearched,
    runClaimCheck,
    selectClaimDirect,
    clearSearch,
  } = useClaimCheck();

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const toastTimerRef = useRef(null);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast({ visible: true, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast({ visible: false, message: '' });
    }, 2400);
  }, []);

  useEffect(() => {
    if (hasSearched && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hasSearched, isVerifying, result?.bestMatch?.id]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      inputRef.current?.focus();
      return;
    }
    runClaimCheck(inputValue);
  };

  const handleExampleClick = (example) => {
    runClaimCheck(example.label);
  };

  const focusSearch = () => {
    inputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="medlens-canvas relative flex min-h-screen flex-col">
      <div aria-hidden="true" className="medlens-grain" />

      {/* Top Navigation Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1360px] items-center justify-between px-5 pt-6 pb-3 sm:px-10 sm:pt-8">
        <button
          type="button"
          onClick={clearSearch}
          className="cursor-pointer font-serif text-2xl font-medium tracking-[-0.02em] text-white transition hover:opacity-85 sm:text-[26px]"
        >
          MedLens
        </button>

        <button
          type="button"
          onClick={clearSearch}
          aria-label="MedLens home"
          className="hidden cursor-pointer transition hover:scale-105 md:block"
        >
          <MedLensCenterMark />
        </button>

        <nav aria-label="Primary navigation" className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={focusSearch}
            className="hidden cursor-pointer text-xs font-semibold uppercase tracking-[0.09em] text-white/80 transition hover:text-white sm:inline-block"
          >
            Verify
          </button>
          <span aria-hidden="true" className="hidden h-px w-6 bg-white/30 sm:inline-block" />
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="inline-flex cursor-pointer items-center rounded-full border border-white/35 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-slate-950"
          >
            Library
          </button>
        </nav>
      </header>

      {/* Main Hero & Live Verification Stage */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between px-5 pt-4 pb-8 sm:px-10 sm:pt-8">
        {/* Hero Composition */}
        <section className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Column: Giant Editorial Headline + Supporting Copy + Dark Glass Search */}
          <div className="relative z-10 lg:col-span-7">
            <h1 className="hero-editorial-title text-[52px] sm:text-[78px] xl:text-[106px]">
              Turn Myths into
              <br />
              Clear Facts
            </h1>

            <p className="mt-5 max-w-md text-lg font-normal leading-snug text-slate-200/90 sm:mt-6 sm:text-[22px]">
              Verify any health claim with trusted NHS, WHO, CDC &amp; MedlinePlus consensus.
            </p>

            {/* Translucent Dark Glass Search Bar */}
            <form
              onSubmit={handleFormSubmit}
              role="search"
              aria-label="Check a health claim"
              className="mt-7 max-w-xl sm:mt-8"
            >
              <div className="search-shell flex items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 pl-4 text-white backdrop-blur-md transition-all focus-within:border-emerald-400/60 focus-within:ring-2 focus-within:ring-emerald-400/20">
                <Search className="h-4.5 w-4.5 shrink-0 text-white/60" aria-hidden="true" />
                <label htmlFor="claim-input" className="sr-only">
                  Paste or type a health claim to check
                </label>
                <input
                  ref={inputRef}
                  id="claim-input"
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask e.g. 'Does cracking your knuckles give you arthritis?'"
                  className="w-full min-w-0 border-0 bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-white/60 focus:outline-none focus:ring-0 focus-visible:outline-none sm:text-[15px]"
                  autoComplete="off"
                />
                {inputValue && (
                  <button
                    type="button"
                    onClick={() => {
                      clearSearch();
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/60 transition hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-emerald-500/90 py-2.5 pr-3 pl-4 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-80 sm:text-sm"
                >
                  <span>{isVerifying ? 'Checking…' : 'Check Claim'}</span>
                  {isVerifying ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>

              {/* 4 Clickable Example Chips */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                  Try an example
                </span>
                {EXAMPLE_PROMPTS.map((example) => (
                  <button
                    key={example.claimId}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-sm transition hover:border-emerald-300/50 hover:bg-white/15 hover:text-white"
                  >
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${TAG_DOT[example.tag] || 'bg-emerald-400'}`}
                      aria-hidden="true"
                    />
                    <span>{example.label}</span>
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Right/Center Column: 3D Flowing Emerald-to-Blue Ribbon Visual */}
          <div className="pointer-events-none relative flex items-center justify-center lg:col-span-5">
            <img
              src="/assets/hero-ribbon.png"
              alt=""
              aria-hidden="true"
              className="w-full max-w-[460px] select-none object-contain drop-shadow-[0_24px_48px_rgba(0,12,36,0.55)] lg:max-w-none lg:scale-110"
            />
          </div>
        </section>

        {/* Live Claim Verification Output (Local Match / Loading Skeleton / Gemini Consensus / Fallback) */}
        {hasSearched && (
          <div ref={resultsRef} className="mt-10 scroll-mt-6">
            {result?.bestMatch && (
              <div className="-mx-4 sm:-mx-6">
                <ResultBento
                  result={result}
                  totalClaims={claims.length}
                  readingLevel={readingLevel}
                  onReadingLevelChange={setReadingLevel}
                  onCopyQuestions={showToast}
                  onSelectClaim={selectClaimDirect}
                  onOpenLibrary={() => setLibraryOpen(true)}
                />
              </div>
            )}

            {!result?.bestMatch && isVerifying && (
              <div className="-mx-4 sm:-mx-6">
                <ClaimLoadingCard query={result?.query || inputValue} />
              </div>
            )}

            {!result?.bestMatch && !isVerifying && (
              <div className="-mx-4 sm:-mx-6">
                <FallbackCard
                  query={result?.query || inputValue}
                  onOpenLibrary={() => setLibraryOpen(true)}
                  onSelectExample={(text) => runClaimCheck(text)}
                />
              </div>
            )}
          </div>
        )}

        {/* Bottom Subtle Inline "How It Works" Strip + Minimal Disclaimer Footer */}
        <div className="mt-12 space-y-6">
          <section
            aria-label="How MedLens works"
            className="flex flex-col items-start justify-center gap-3 border-t border-white/10 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:gap-6 sm:text-sm"
          >
            <span className="flex items-center gap-2">
              <span className="font-semibold text-emerald-300">1.</span>
              <span>Paste a claim</span>
            </span>
            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:inline-block" />
            <span className="flex items-center gap-2">
              <span className="font-semibold text-teal-300">2.</span>
              <span>Check trusted sources</span>
            </span>
            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 sm:inline-block" />
            <span className="flex items-center gap-2">
              <span className="font-semibold text-sky-300">3.</span>
              <span>Read simply &amp; ask your doctor</span>
            </span>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
            <p>
              MedLens never diagnoses or replaces professional medical advice—it helps you verify
              and understand public health information.
            </p>
            <div className="flex items-center gap-4 font-semibold text-slate-300">
              <a
                href="https://www.nhs.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
              >
                NHS
              </a>
              <a
                href="https://www.who.int/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
              >
                WHO
              </a>
              <a
                href="https://www.cdc.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
              >
                CDC
              </a>
              <a
                href="https://medlineplus.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white"
              >
                MedlinePlus
              </a>
            </div>
          </footer>
        </div>
      </main>

      <ClaimsLibraryModal
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        claims={claims}
        onSelectClaim={selectClaimDirect}
      />

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
