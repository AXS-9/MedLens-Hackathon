import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { ReadingLevelSlider } from './ReadingLevelSlider';

const STATUS_META = {
  'Supported by evidence': {
    badgeClass: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300',
    accentBar: 'from-emerald-400/80 to-teal-400/80',
    iconClass: 'text-emerald-300',
    summary: 'Consistent with current public health guidance',
    Icon: CheckCircle2,
  },
  'Needs context': {
    badgeClass: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
    accentBar: 'from-amber-400/80 to-orange-400/80',
    iconClass: 'text-amber-300',
    summary: 'Partially true or depends on individual context',
    Icon: AlertTriangle,
  },
  'Common myth': {
    badgeClass: 'border-rose-400/30 bg-rose-400/15 text-rose-300',
    accentBar: 'from-rose-400/80 to-pink-400/80',
    iconClass: 'text-rose-300',
    summary: 'Not supported by scientific evidence',
    Icon: XCircle,
  },
  supported: {
    badgeClass: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300',
    accentBar: 'from-emerald-400/80 to-teal-400/80',
    iconClass: 'text-emerald-300',
    summary: 'Consistent with current public health guidance',
    Icon: CheckCircle2,
  },
  mixed: {
    badgeClass: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
    accentBar: 'from-amber-400/80 to-orange-400/80',
    iconClass: 'text-amber-300',
    summary: 'Partially true or depends on individual context',
    Icon: AlertTriangle,
  },
  myth: {
    badgeClass: 'border-rose-400/30 bg-rose-400/15 text-rose-300',
    accentBar: 'from-rose-400/80 to-pink-400/80',
    iconClass: 'text-rose-300',
    summary: 'Not supported by scientific evidence',
    Icon: XCircle,
  },
};

const SOURCE_META = {
  NHS: {
    fullName: 'UK National Health Service',
    badgeClass: 'border-sky-400/30 bg-sky-400/15 text-sky-200',
    description: 'Evidence-based public health guidance reviewed by UK clinicians.',
  },
  WHO: {
    fullName: 'World Health Organization',
    badgeClass: 'border-cyan-400/30 bg-cyan-400/15 text-cyan-200',
    description: 'Global scientific consensus and international health standards.',
  },
  CDC: {
    fullName: 'Centers for Disease Control and Prevention',
    badgeClass: 'border-indigo-400/30 bg-indigo-400/15 text-indigo-200',
    description: 'U.S. federal public health guidance backed by epidemiological data.',
  },
  MedlinePlus: {
    fullName: 'MedlinePlus (U.S. National Library of Medicine)',
    badgeClass: 'border-teal-400/30 bg-teal-400/15 text-teal-200',
    description: 'Peer-reviewed consumer health library from the NIH.',
  },
};

export function ResultBento({
  result,
  readingLevel,
  onReadingLevelChange,
  onCopyQuestions,
  onSelectClaim,
}) {
  const [copied, setCopied] = useState(false);

  const claim = result.bestMatch;
  const status = STATUS_META[claim.status] || STATUS_META['Needs context'];
  const StatusIcon = status.Icon;
  const source = SOURCE_META[claim.sourceName] || {
    fullName: claim.sourceName,
    badgeClass: 'border-white/15 bg-white/10 text-slate-200',
    description: 'Trusted public health reference source.',
  };

  const hasRelated = result.relatedClaims && result.relatedClaims.length > 0;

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
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-4 sm:px-6"
    >
      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Card 1: Primary Verdict + Explanation + Reading Level Slider */}
        <article className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${status.accentBar}`}
          />

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-tight sm:text-[13px] ${status.badgeClass}`}
            >
              <StatusIcon className={`h-3.5 w-3.5 ${status.iconClass}`} aria-hidden="true" />
              {claim.status}
            </span>
            <span className="text-xs font-medium text-slate-400">• {claim.category}</span>
          </div>

          <h2 className="mt-5 font-serif text-2xl font-medium tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl">
            {claim.title}
          </h2>
          <p className="mt-2 text-sm font-medium text-slate-300/90">
            {claim.summaryLine || status.summary}
          </p>

          <div className="mt-7">
            <ReadingLevelSlider value={readingLevel} onChange={onReadingLevelChange} />
          </div>

          {/* Seamless explanation copy directly inside the glass card */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <p
              key={`${claim.id}-${readingLevel}`}
              aria-live="polite"
              className="animate-text-crossfade text-[15px] leading-relaxed text-[#CBD5E1] sm:text-[16.5px] sm:leading-[1.75]"
            >
              {explanationText}
            </p>
          </div>
        </article>

        {/* Card 2: Trusted Source Evidence Card */}
        <aside className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Evidence Source
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${source.badgeClass}`}
              >
                {claim.sourceName}
              </span>
            </div>

            <h3 className="mt-5 text-lg font-semibold tracking-tight text-[#F8FAFC]">
              {source.fullName}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              {source.description}
            </p>
          </div>

          <div className="mt-8 space-y-2.5">
            <a
              href={claim.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-emerald-500/90 px-5 py-3 text-sm font-semibold text-slate-950 transition-all duration-200 hover:bg-emerald-400"
            >
              <span>Read official guidance</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <p className="truncate text-center text-[11px] font-medium text-slate-400">
              {claim.sourceUrl.replace(/^https?:\/\//, '')}
            </p>
          </div>
        </aside>

        {/* Card 3: Ask Your Doctor Card */}
        <article
          className={`glass-card rounded-3xl p-6 sm:p-8 ${
            hasRelated ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-teal-400/25 bg-teal-400/15 text-teal-300">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-[#F8FAFC] sm:text-xl">
                  Ask Your Doctor
                </h3>
                <p className="text-xs text-slate-400 sm:text-sm">
                  3 practical, non-diagnostic questions for your next visit
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                copied
                  ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-300'
                  : 'border-white/15 bg-white/[0.06] text-slate-200 hover:border-teal-300/40 hover:bg-white/15 hover:text-white'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-teal-300" aria-hidden="true" />
                  <span>Copy Questions</span>
                </>
              )}
            </button>
          </div>

          <ol
            className={`mt-6 divide-y divide-white/10 ${
              !hasRelated ? 'lg:grid lg:grid-cols-3 lg:gap-6 lg:divide-y-0' : ''
            }`}
          >
            {claim.doctorQuestions.map((question, idx) => (
              <li
                key={question}
                className={`flex items-start gap-3.5 py-4 first:pt-0 last:pb-0 ${
                  !hasRelated ? 'lg:border-t lg:border-white/10 lg:pt-4 lg:pb-0' : ''
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal-400/30 bg-teal-400/15 text-xs font-bold text-teal-300">
                  {idx + 1}
                </span>
                <p className="text-[14.5px] leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                  {question}
                </p>
              </li>
            ))}
          </ol>
        </article>

        {/* Card 4: Only show Related Claims when actual related claims exist */}
        {hasRelated && (
          <aside className="glass-card rounded-3xl p-6 sm:p-7 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-200">
                <Layers className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-tight text-[#F8FAFC]">
                  Related Claims
                </h3>
                <p className="text-xs text-slate-400">Closely related topics</p>
              </div>
            </div>

            <div className="mt-5 divide-y divide-white/10">
              {result.relatedClaims.map((related) => {
                const rMeta = STATUS_META[related.status] || STATUS_META['Needs context'];
                const RIcon = rMeta.Icon;
                return (
                  <button
                    key={related.id}
                    type="button"
                    onClick={() => onSelectClaim(related)}
                    className="group flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left transition first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F8FAFC] group-hover:text-teal-300">
                        {related.title}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <RIcon className={`h-3.5 w-3.5 ${rMeta.iconClass}`} aria-hidden="true" />
                        <span>{related.status}</span>
                        <span>•</span>
                        <span>{related.sourceName}</span>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-300"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
