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
    pill: 'border-emerald-400/30 bg-emerald-400/15 text-emerald-300',
    Icon: CheckCircle2,
    iconColor: 'text-emerald-300',
  },
  'Needs context': {
    pill: 'border-amber-400/30 bg-amber-400/15 text-amber-300',
    Icon: AlertTriangle,
    iconColor: 'text-amber-300',
  },
  'Common myth': {
    pill: 'border-rose-400/30 bg-rose-400/15 text-rose-300',
    Icon: XCircle,
    iconColor: 'text-rose-300',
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="library-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide-up flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-slate-950/85 text-slate-100 shadow-2xl backdrop-blur-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
          <div>
            <h2
              id="library-title"
              className="text-xl font-bold tracking-tight text-[#F8FAFC]"
            >
              Curated Claim Library
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">
              {claims.length} verified topics sourced from NHS, WHO, CDC, and MedlinePlus
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close claim library"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Status filters */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 bg-white/[0.03] px-6 py-3">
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
                    ? 'border-emerald-400/50 bg-emerald-500/90 text-slate-950'
                    : 'border-white/15 bg-white/[0.06] text-slate-300 hover:border-teal-300/40 hover:text-white'
                }`}
              >
                <span>{filter}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active ? 'bg-slate-950/15 text-slate-950' : 'bg-white/10 text-slate-300'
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
                className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-300/40 hover:bg-white/[0.1]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.pill}`}
                    >
                      <Icon className={`h-3 w-3 ${style.iconColor}`} aria-hidden="true" />
                      {claim.status}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {claim.category} • {claim.sourceName}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#F8FAFC] group-hover:text-teal-200 sm:text-[15px]">
                    {claim.title}
                  </p>
                </div>
                <ArrowUpRight
                  className="h-4.5 w-4.5 shrink-0 text-slate-400 transition group-hover:text-teal-300"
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
