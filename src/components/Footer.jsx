import { Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white/70 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-3">
            <Shield
              className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#0D9488]"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              MedLens never diagnoses or replaces professional medical advice—it helps you verify
              and understand public health information.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-7 text-xs font-semibold text-slate-500 sm:shrink-0 sm:pl-0">
            <a
              href="https://www.nhs.uk/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#2563EB]"
            >
              NHS
            </a>
            <a
              href="https://www.who.int/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#2563EB]"
            >
              WHO
            </a>
            <a
              href="https://www.cdc.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#2563EB]"
            >
              CDC
            </a>
            <a
              href="https://medlineplus.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#2563EB]"
            >
              MedlinePlus
            </a>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] font-medium text-slate-400">
          Built for HackTheCure • Health Education &amp; Misinformation Track
        </p>
      </div>
    </footer>
  );
}
