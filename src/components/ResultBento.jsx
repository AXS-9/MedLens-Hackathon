import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookMarked,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  ShieldAlert,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { ReadingLevelSlider } from './ReadingLevelSlider';

const STATUS_META = {
  'Supported by evidence': {
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    accentBar: 'from-emerald-500 to-teal-500',
    iconClass: 'text-emerald-600',
    summary: 'Consistent with current public health guidance',
    Icon: CheckCircle2,
  },
  'Needs context': {
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    accentBar: 'from-amber-400 to-orange-400',
    iconClass: 'text-amber-600',
    summary: 'Partially true or depends on individual context',
    Icon: AlertTriangle,
  },
  'Common myth': {
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
    accentBar: 'from-rose-500 to-pink-500',
    iconClass: 'text-rose-600',
    summary: 'Not supported by scientific evidence',
    Icon: XCircle,
  },
  supported: {
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    accentBar: 'from-emerald-500 to-teal-500',
    iconClass: 'text-emerald-600',
    summary: 'Consistent with current public health guidance',
    Icon: CheckCircle2,
  },
  mixed: {
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
    accentBar: 'from-amber-400 to-orange-400',
    iconClass: 'text-amber-600',
    summary: 'Partially true or depends on individual context',
    Icon: AlertTriangle,
  },
  myth: {
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
    accentBar: 'from-rose-500 to-pink-500',
    iconClass: 'text-rose-600',
    summary: 'Not supported by scientific evidence',
    Icon: XCircle,
  },
};

const SOURCE_META = {
  NHS: {
    fullName: 'UK National Health Service',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    description: 'Evidence-based public health guidance reviewed by UK clinicians.',
  },
  WHO: {
    fullName: 'World Health Organization',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'Global scientific consensus and international health standards.',
  },
  CDC: {
    fullName: 'Centers for Disease Control and Prevention',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    description: 'U.S. federal public health guidance backed by epidemiological data.',
  },
  MedlinePlus: {
    fullName: 'MedlinePlus (U.S. National Library of Medicine)',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
    description: 'Peer-reviewed consumer health library from the NIH.',
  },
};

const READING_LEVEL_DISPLAY = {
  standard: 'Standard',
  simple: 'Simple',
  kidFriendly: 'Kid-Friendly (Grade 6)',
};

export function ResultBento({
  result,
  totalClaims = 15,
  readingLevel,
  onReadingLevelChange,
  onCopyQuestions,
  onSelectClaim,
  onOpenLibrary,
}) {
  const [copied, setCopied] = useState(false);

  const claim = result.bestMatch;
  const isLiveResult = result.sourceType === 'gemini' || Boolean(claim.isGenerated);
  const status = STATUS_META[claim.status] || STATUS_META['Needs context'];
  const StatusIcon = status.Icon;
  const source = SOURCE_META[claim.sourceName] || {
    fullName: claim.sourceName,
    badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
    description: 'Trusted public health reference source.',
  };

  const handleCopy = async () => {
    const formatted = [
      `MedLens — Questions to ask your doctor about: "${claim.title}"`,
      '',
      ...claim.doctorQuestions.map((q, idx) => `${idx + 1}. ${q}`),
      '',
      `Reference (${claim.sourceName}): ${claim.sourceUrl}`,
    ].join('\n');

    let success = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(formatted);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        success = document.execCommand('copy');
      } catch {
        success = false;
      }
      document.body.removeChild(textarea);
    }

    if (success) {
      setCopied(true);
      onCopyQuestions('Copied! Ready to bring to your doctor.');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      onCopyQuestions('Could not copy automatically — please select and copy the text.');
    }
  };

  const explanationText = claim.explanations[readingLevel] || claim.explanations.standard;

  return (
    <section
      key={claim.id}
      aria-label="Claim verification result"
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      {/* Top query echo */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          {isLiveResult ? 'Evidence check for ' : 'Showing closest verified match for '}
          <span className="font-semibold text-slate-800">“{result.query}”</span>
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-600">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLiveResult
                ? 'bg-[#0D9488]'
                : result.confidence === 'high'
                  ? 'bg-emerald-500'
                  : result.confidence === 'medium'
                    ? 'bg-amber-500'
                    : 'bg-slate-400'
            }`}
            aria-hidden="true"
          />
          {isLiveResult
            ? 'Public health consensus'
            : result.confidence === 'high'
              ? 'Strong keyword match'
              : result.confidence === 'medium'
                ? 'Good keyword match'
                : 'Partial keyword match'}
        </span>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Card 1: Primary Verdict + Explanation + Reading Level Slider */}
        <article className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${status.accentBar}`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-tight sm:text-[13px] ${status.badgeClass}`}
              >
                <StatusIcon className={`h-4 w-4 ${status.iconClass}`} aria-hidden="true" />
                {claim.status}
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {claim.category}
              </span>
            </div>

            <a
              href={claim.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1 text-xs font-semibold text-[#2563EB] transition hover:border-blue-300 hover:bg-blue-100"
            >
              <span>{claim.sourceName} source</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <h2 className="mt-5 text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
            {claim.title}
          </h2>
          <p className="mt-1.5 text-sm font-medium text-slate-500">
            {claim.summaryLine || status.summary}
          </p>

          <div className="mt-7">
            <ReadingLevelSlider value={readingLevel} onChange={onReadingLevelChange} />
          </div>

          {/* Smoothly cross-fading explanation panel */}
          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-5 sm:p-6">
            <p
              key={`${claim.id}-${readingLevel}`}
              aria-live="polite"
              className="animate-text-crossfade text-[15px] leading-relaxed text-slate-700 sm:text-[16.5px] sm:leading-[1.7]"
            >
              {explanationText}
            </p>
          </div>

          {/* Explainable matched keywords */}
          {result.matchedTerms && result.matchedTerms.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Matched terms
              </span>
              {result.matchedTerms.map((term) => (
                <span
                  key={term}
                  className="rounded-md border border-slate-200/80 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600"
                >
                  {term}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Card 2: Trusted Source Evidence Card */}
        <aside className="flex flex-col gap-4 sm:gap-5 lg:col-span-4">
          <div className="glass-card flex flex-1 flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Evidence Source
                </span>
                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${source.badgeClass}`}
                >
                  {claim.sourceName}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-bold tracking-tight text-slate-900">
                {source.fullName}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {source.description}
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <a
                href={claim.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2563EB] hover:shadow-md hover:shadow-blue-600/20"
              >
                <span>Read official guidance</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
              <p className="truncate text-center text-[11px] font-medium text-slate-400">
                {claim.sourceUrl.replace(/^https?:\/\//, '')}
              </p>
            </div>
          </div>

          {/* Quick summary metadata tile */}
          <div className="glass-card grid grid-cols-2 gap-3 rounded-3xl p-5">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Level
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {READING_LEVEL_DISPLAY[readingLevel]}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Category
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">{claim.category}</p>
            </div>
          </div>
        </aside>

        {/* Card 3: Ask Your Doctor Card */}
        <article className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-blue-50 text-[#0D9488] ring-1 ring-teal-200/70">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  Ask Your Doctor
                </h3>
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  3 practical, non-diagnostic questions for your next visit
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                copied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-800 shadow-2xs hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-900'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#0D9488]" aria-hidden="true" />
                  <span>Copy Questions</span>
                </>
              )}
            </button>
          </div>

          <ol className="mt-6 space-y-3">
            {claim.doctorQuestions.map((question, idx) => (
              <li
                key={question}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200/75 bg-white/80 p-4 transition hover:border-teal-200"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-[#0D9488] ring-1 ring-teal-200/70">
                  {idx + 1}
                </span>
                <p className="pt-0.5 text-[14.5px] leading-relaxed text-slate-700 sm:text-[15px]">
                  {question}
                </p>
              </li>
            ))}
          </ol>
        </article>

        {/* Card 4: Related Claims / Explore More */}
        <aside className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                {result.relatedClaims.length > 0 ? (
                  <Layers className="h-4.5 w-4.5" aria-hidden="true" />
                ) : (
                  <BookMarked className="h-4.5 w-4.5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h3 className="text-base font-bold tracking-tight text-slate-900">
                  {result.relatedClaims.length > 0 ? 'Related Claims' : 'Explore Full Library'}
                </h3>
                <p className="text-xs text-slate-500">
                  {result.relatedClaims.length > 0
                    ? 'Jump to another closely related topic'
                    : `Browse all ${totalClaims} verified health claims`}
                </p>
              </div>
            </div>

            {result.relatedClaims.length > 0 ? (
              <div className="mt-5 space-y-2.5">
                {result.relatedClaims.map((related) => {
                  const rMeta = STATUS_META[related.status] || STATUS_META['Needs context'];
                  const RIcon = rMeta.Icon;
                  return (
                    <button
                      key={related.id}
                      type="button"
                      onClick={() => onSelectClaim(related)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-white hover:shadow-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800 group-hover:text-teal-900">
                          {related.title}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <RIcon className={`h-3.5 w-3.5 ${rMeta.iconClass}`} aria-hidden="true" />
                          <span>{related.status}</span>
                          <span>•</span>
                          <span>{related.sourceName}</span>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0D9488]"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 text-sm leading-relaxed text-slate-600">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]"
                    aria-hidden="true"
                  />
                  <p>
                    Every entry in MedLens includes Standard, Simple, and Grade 6 explanations plus
                    printable doctor questions sourced from NHS, WHO, CDC, or MedlinePlus.
                  </p>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/40 hover:text-teal-900"
          >
            <span>Browse all {totalClaims} claims</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </section>
  );
}
