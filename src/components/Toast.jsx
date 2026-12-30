import { CheckCircle2 } from 'lucide-react';

export function Toast({ message, visible }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-toast-pop fixed bottom-6 left-1/2 z-50 flex items-center gap-2 rounded-full border border-emerald-200 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl shadow-slate-900/20"
    >
      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
