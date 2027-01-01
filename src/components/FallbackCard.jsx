import { BookOpen, ExternalLink, SearchX } from 'lucide-react';

export function FallbackCard({ query, onOpenLibrary, onSelectExample }) {
  const encoded = encodeURIComponent(query);

  const searchLinks = [
    {
      name: 'Search NHS',
      subtitle: 'UK National Health Service',
      url: `https://www.nhs.uk/search/results?q=${encoded}`,
    },
    {
      name: 'Search WHO',
      subtitle: 'World Health Organization',
      url: `https://www.who.int/home/search-results?indexCatalogue=genericsearchindex1&searchQuery=${encoded}&wordsMode=AnyWord`,
    },
    {
      name: 'Search MedlinePlus',
      subtitle: 'U.S. National Library of Medicine',
      url: `https://vsearch.nlm.nih.gov/vivisimo/cgi-bin/query-meta?v%3Aproject=medlineplus&v%3Asources=medlineplus-bundle&query=${encoded}`,
    },
  ];

  const suggestedQueries = [
    'Vaccines cause autism',
    'Vitamin D bone health',
    'Blue light glasses eye strain',
  ];

  return (
    <section
      aria-label="No strong match found"
      className="animate-fade-slide-up mx-auto max-w-4xl px-4 pb-6 sm:px-6"
    >
      <div className="glass-card rounded-3xl p-6 sm:p-10">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-slate-200">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
              No verified match found for “{query}”
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
              MedLens couldn&apos;t confirm this claim right now. Rather than guessing, you can
              explore these trusted public health libraries directly:
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {searchLinks.map((source) => (
            <a
              key={source.name}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300/40 hover:bg-white/[0.12]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-bold text-[#F8FAFC] group-hover:text-teal-300">
                  {source.name}
                </span>
                <ExternalLink
                  className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-teal-300"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">{source.subtitle}</p>
            </a>
          ))}
        </div>

        <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Or try
            </span>
            {suggestedQueries.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onSelectExample(item)}
                className="cursor-pointer rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-300/40 hover:bg-white/15 hover:text-white"
              >
                {item}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-teal-300/40 hover:bg-white/[0.14] hover:text-white sm:text-sm"
          >
            <BookOpen className="h-4 w-4 text-teal-300" aria-hidden="true" />
            <span>Browse library</span>
          </button>
        </div>
      </div>
    </section>
  );
}
