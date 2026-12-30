import { useState, useRef, useCallback } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  SlidersHorizontal,
  Stethoscope,
} from 'lucide-react';
import { useClaimCheck } from './hooks/useClaimCheck';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { ResultBento } from './components/ResultBento';
import { ClaimLoadingCard } from './components/ClaimLoadingCard';
import { FallbackCard } from './components/FallbackCard';
import { ClaimsLibraryModal } from './components/ClaimsLibraryModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';

export default function App() {
  const {
    claims,
    statusCounts,
    inputValue,
    setInputValue,
    result,
    isVerifying,
    readingLevel,
    setReadingLevel,
    hasSearched,
    checkClaim,
    selectClaimDirect,
    clearSearch,
  } = useClaimCheck();

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast({ visible: true, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast({ visible: false, message: '' });
    }, 2400);
  }, []);

  const handleExampleClick = (example) => {
    checkClaim(example.label);
  };

  return (
    <div className="medlens-bg relative flex min-h-screen flex-col">
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="medlens-grid pointer-events-none fixed inset-x-0 top-0 h-[420px]"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Header
          totalClaims={claims.length}
          onOpenLibrary={() => setLibraryOpen(true)}
          onReset={clearSearch}
        />

        <main className="flex-1">
          <HeroSearch
            inputValue={inputValue}
            onChange={setInputValue}
            onSubmit={() => checkClaim()}
            onClear={clearSearch}
            onExampleClick={handleExampleClick}
            hasSearched={hasSearched}
            isSearching={isVerifying}
          />

          {/* Active Result (Local match or live public health consensus card) */}
          {hasSearched && result?.bestMatch && (
            <ResultBento
              result={result}
              totalClaims={claims.length}
              readingLevel={readingLevel}
              onReadingLevelChange={setReadingLevel}
              onCopyQuestions={showToast}
              onSelectClaim={selectClaimDirect}
              onOpenLibrary={() => setLibraryOpen(true)}
            />
          )}

          {/* Loading Skeleton while verifying new health claim */}
          {hasSearched && !result?.bestMatch && isVerifying && (
            <ClaimLoadingCard query={result?.query || inputValue} />
          )}

          {/* Graceful Fallback when no match could be verified */}
          {hasSearched && !result?.bestMatch && !isVerifying && (
            <FallbackCard
              query={result?.query || inputValue}
              onOpenLibrary={() => setLibraryOpen(true)}
              onSelectExample={(text) => checkClaim(text)}
            />
          )}

          {/* Clean bento overview strip before first search */}
          {!hasSearched && (
            <section
              aria-label="How MedLens works"
              className="mx-auto max-w-5xl px-4 pb-16 sm:px-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="glass-card rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-teal-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-bold tracking-tight text-slate-900">
                    Trust Check Badges
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Instantly see whether a claim is evidence-backed, needs context, or a common
                    myth—with clickable NHS, WHO, CDC, and MedlinePlus links.
                  </p>
                </div>

                <div className="glass-card rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-teal-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-[#0D9488] ring-1 ring-teal-200/70">
                    <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-bold tracking-tight text-slate-900">
                    3 Reading Levels
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Slide smoothly between Standard, Simple, and Kid-Friendly (Grade 6) summaries
                    with zero page reloads.
                  </p>
                </div>

                <div className="glass-card rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-teal-200">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200/70">
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-bold tracking-tight text-slate-900">
                    Ask Your Doctor
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Every result includes 3 practical, non-diagnostic questions you can copy in one
                    tap and bring to a real clinician.
                  </p>
                </div>
              </div>

              {/* Compact local database overview bar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/70 px-5 py-3.5 text-xs text-slate-600 backdrop-blur">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="font-semibold text-slate-800">
                    {claims.length} local claims ready:
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
                    {statusCounts['Common myth']} myths
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
                    {statusCounts['Needs context']} need context
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    {statusCounts['Supported by evidence']} supported
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLibraryOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#0D9488] transition hover:text-[#0F766E]"
                >
                  <span>Browse library</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}
        </main>

        <Footer />
      </div>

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
