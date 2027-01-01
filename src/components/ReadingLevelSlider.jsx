import { BookOpen, GraduationCap, MessageCircle } from 'lucide-react';

const LEVELS = [
  {
    id: 'standard',
    label: 'Standard',
    shortHint: 'Clinical summary',
    Icon: GraduationCap,
  },
  {
    id: 'simple',
    label: 'Simple',
    shortHint: 'Plain English',
    Icon: MessageCircle,
  },
  {
    id: 'kidFriendly',
    label: 'Kid-Friendly',
    shortHint: 'Grade 6',
    Icon: BookOpen,
  },
];

export function ReadingLevelSlider({ value, onChange }) {
  const activeIndex = Math.max(
    0,
    LEVELS.findIndex((level) => level.id === value)
  );

  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(LEVELS[(index + 1) % LEVELS.length].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(LEVELS[(index - 1 + LEVELS.length) % LEVELS.length].id);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          id="reading-level-label"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Reading Level
        </span>
        <span className="text-xs font-medium text-teal-300">
          {LEVELS[activeIndex].shortHint}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="reading-level-label"
        className="relative grid grid-cols-3 rounded-2xl border border-white/15 bg-white/10 p-1"
      >
        {/* Smoothly animated sliding thumb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />

        {LEVELS.map((level, index) => {
          const isActive = value === level.id;
          const Icon = level.Icon;

          return (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(level.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`relative z-10 flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-center transition-colors duration-200 sm:flex-row sm:gap-1.5 ${
                isActive
                  ? 'text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 transition-colors ${
                  isActive ? 'text-slate-950' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span className="text-xs font-semibold leading-tight sm:text-[13px]">
                {level.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
