import { AppMode } from '../types';

interface TopNavProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

export function TopNav({ mode, onModeChange }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <span
          className="text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 sm:text-xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          WMC Church Helper
        </span>

        <nav
          aria-label="View switcher"
          className="flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-[#F3EFE6] p-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => onModeChange('coordinator')}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] sm:px-4 ${
              mode === 'coordinator'
                ? 'bg-[#8B1E24] text-white shadow-xs'
                : 'text-[#44403C] hover:bg-white/70 hover:text-[#1C1917]'
            }`}
          >
            <span className="sm:hidden">Coordinator</span>
            <span className="hidden sm:inline">Coordinator View</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('volunteer')}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8B1E24] sm:px-4 ${
              mode === 'volunteer'
                ? 'bg-[#8B1E24] text-white shadow-xs'
                : 'text-[#44403C] hover:bg-white/70 hover:text-[#1C1917]'
            }`}
          >
            <span className="sm:hidden">Volunteer</span>
            <span className="hidden sm:inline">Volunteer View</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
