import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  X,
  XCircle,
} from 'lucide-react';

const FILTERS = ['All', 'Common myth', 'Needs context', 'Supported by evidence'];

const STATUS_STYLE = {
  'Supported by evidence': {
    pill: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  'Needs context': {
    pill: 'border-amber-200 bg-amber-50 text-amber-800',
    Icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  'Common myth': {
    pill: 'border-rose-200 bg-rose-50 text-rose-800',
    Icon: XCircle,
    iconColor: 'text-rose-600',
  },
};

export function ClaimsLibraryModal({ isOpen, onClose, claims, onSelectClaim }) {
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered =
    activeFilter === 'All'
      ? claims
      : claims.filter((item) => item.status === activeFilter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide-up flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-5">
          <div>
            <h2
              id="library-title"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              Curated Claim Library
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {claims.length} verified topics sourced from NHS, WHO, CDC, and MedlinePlus
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close claim library"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Status filters */}
        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-6 py-3">
          {FILTERS.map((filter) => {
            const count =
              filter === 'All'
                ? claims.length
                : claims.filter((c) => c.status === filter).length;
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-slate-900'
                }`}
              >
                <span>{filter}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-6 py-4">
          {filtered.map((claim) => {
            const style = STATUS_STYLE[claim.status] || STATUS_STYLE['Needs context'];
            const Icon = style.Icon;
            return (
              <button
                key={claim.id}
                type="button"
                onClick={() => {
                  onSelectClaim(claim);
                  onClose();
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${style.pill}`}
                    >
                      <Icon className={`h-3 w-3 ${style.iconColor}`} aria-hidden="true" />
                      {claim.status}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {claim.category} • {claim.sourceName}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-teal-900 sm:text-[15px]">
                    {claim.title}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4.5 w-4.5 shrink-0 text-slate-400 transition group-hover:text-[#0D9488]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
