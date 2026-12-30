import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Info,
  ShieldCheck,
  Stethoscope,
  Tag,
} from 'lucide-react';
import { buildDoctorQuestions } from '../services/healthApis';

export function VerifiedSourcesLoading({ query }) {
  return (
    <section
      aria-label="Searching verified public health sources"
      aria-live="polite"
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-[#0D9488]" />
            </span>
            <p className="text-sm font-semibold text-slate-800 sm:text-[15px]">
              Checking verified public health sources for{' '}
              <span className="text-[#0D9488]">“{query}”</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="rounded-full border border-teal-200 bg-teal-50/70 px-2.5 py-1 text-teal-800">
              MedlinePlus
            </span>
            <span className="rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-blue-800">
              NLM Clinical Tables
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-2xl border border-slate-200/80 bg-slate-50/90 p-5"
              >
                <div className="h-4 w-48 rounded-md bg-slate-200" />
                <div className="mt-3 h-3 w-full rounded-md bg-slate-200/80" />
                <div className="mt-2 h-3 w-5/6 rounded-md bg-slate-200/80" />
              </div>
            ))}
          </div>
          <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-slate-50/90 p-5 lg:col-span-4">
            <div className="h-4 w-36 rounded-md bg-slate-200" />
            <div className="mt-4 flex flex-wrap gap-2">
              <div className="h-7 w-24 rounded-full bg-slate-200/80" />
              <div className="h-7 w-32 rounded-full bg-slate-200/80" />
              <div className="h-7 w-20 rounded-full bg-slate-200/80" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VerifiedSourcesView({ data, onCopyQuestions, onOpenLibrary }) {
  const [copied, setCopied] = useState(false);

  const { query, medlinePlus, clinicalTables } = data;
  const hasMedline = medlinePlus.items.length > 0;
  const hasClinical = clinicalTables.items.length > 0;

  const topConditionName = clinicalTables.items[0]?.consumerName || '';
  const doctorQuestions = buildDoctorQuestions(query, topConditionName);

  const handleCopy = async () => {
    const formatted = [
      `MedLens — Questions to ask your doctor about: "${query}"`,
      '',
      ...doctorQuestions.map((q, idx) => `${idx + 1}. ${q}`),
      '',
      ...(hasMedline ? [`MedlinePlus: ${medlinePlus.items[0].url}`] : []),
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

  const encodedQuery = encodeURIComponent(query);

  return (
    <section
      aria-label="Verified sources found"
      className="animate-fade-slide-up mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      {/* Top context banner */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          No exact myth card matched — showing live reference data for{' '}
          <span className="font-semibold text-slate-800">“{query}”</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {hasMedline && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
              MedlinePlus
            </span>
          )}
          {hasClinical && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              NLM Clinical Tables
            </span>
          )}
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Primary Header + MedlinePlus Consumer Health Summaries */}
        <article className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0D9488] to-[#2563EB]"
          />

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" aria-hidden="true" />
                Verified Sources Found
              </span>
              <h2 className="mt-3.5 text-2xl font-bold tracking-[-0.025em] text-slate-900 sm:text-3xl">
                {query}
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Educational summaries and standardized terminology retrieved directly from U.S.
                National Library of Medicine public health services.
              </p>
            </div>
          </div>

          {/* MedlinePlus Topics */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Consumer Health Summaries
              </span>
              <span className="text-xs font-medium text-slate-400">
                Source: MedlinePlus (NIH)
              </span>
            </div>

            {hasMedline ? (
              <div className="space-y-3">
                {medlinePlus.items.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-2xl border border-slate-200/85 bg-white/85 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-white hover:shadow-md hover:shadow-slate-900/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold tracking-tight text-slate-900 group-hover:text-[#0D9488] sm:text-lg">
                          {item.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                          <span className="rounded-md bg-teal-50 px-2 py-0.5 text-teal-800">
                            MedlinePlus
                          </span>
                          <span>{item.organization}</span>
                          {item.groups.map((grp) => (
                            <span
                              key={grp}
                              className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600"
                            >
                              {grp}
                            </span>
                          ))}
                        </div>
                      </div>
                      <ExternalLink
                        className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#0D9488]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/75 p-5 text-sm text-slate-600">
                <p>
                  {medlinePlus.ok
                    ? 'No direct MedlinePlus health topic summary matched this exact phrasing.'
                    : 'MedlinePlus live summaries were temporarily unreachable.'}
                </p>
                <a
                  href={`https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${encodedQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  <span>Search MedlinePlus directly</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </article>

        {/* Side Column: Normalized Clinical Terms + Extra Authoritative Search Links */}
        <aside className="flex flex-col gap-4 sm:gap-5 lg:col-span-4">
          <div className="glass-card flex flex-1 flex-col rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Normalized Terms
                </span>
              </div>
              <span className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                NLM
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Standardized condition and symptom names from the NLM Clinical Table Search Service.
            </p>

            {hasClinical ? (
              <div className="mt-4 space-y-2">
                {clinicalTables.items.map((term) => (
                  <a
                    key={term.id}
                    href={term.searchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2.5 transition hover:border-blue-300 hover:bg-blue-50/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                        <span className="truncate text-sm font-semibold text-slate-800 group-hover:text-blue-900">
                          {term.consumerName}
                        </span>
                      </div>
                      {(term.primaryName || term.icd10Code) && (
                        <p className="mt-0.5 pl-5 text-[11px] text-slate-500">
                          {term.primaryName ? term.primaryName : ''}
                          {term.primaryName && term.icd10Code ? ' • ' : ''}
                          {term.icd10Code ? `ICD-10: ${term.icd10Code}` : ''}
                        </p>
                      )}
                    </div>
                    <ExternalLink
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#2563EB]"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-600">
                {clinicalTables.ok
                  ? 'No standardized condition names matched this query.'
                  : 'NLM Clinical Tables was temporarily unreachable.'}
              </div>
            )}

            {/* Quick NHS / WHO cross-check */}
            <div className="mt-5 border-t border-slate-200/70 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Cross-check directly
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <a
                  href={`https://www.nhs.uk/search/results?q=${encodedQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-[#2563EB]"
                >
                  <span>NHS</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href={`https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=${encodedQuery}&wordsMode=AnyWord`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
                >
                  <span>WHO</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-800"
                >
                  Claim Library
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Ask Your Doctor Card (Full 12-col bento row for clean balance) */}
        <article className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-12">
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
                  3 practical, non-diagnostic questions to discuss with a healthcare professional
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

          <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {doctorQuestions.map((question, idx) => (
              <li
                key={question}
                className="flex items-start gap-3 rounded-2xl border border-slate-200/75 bg-white/80 p-4 transition hover:border-teal-200"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-xs font-bold text-[#0D9488] ring-1 ring-teal-200/70">
                  {idx + 1}
                </span>
                <p className="pt-0.5 text-[14px] leading-relaxed text-slate-700">{question}</p>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs leading-relaxed text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" aria-hidden="true" />
            <p>
              <strong>Non-diagnostic information only:</strong> These links and summaries are for
              general health education and never replace personalized evaluation, diagnosis, or
              treatment from a qualified clinician.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
