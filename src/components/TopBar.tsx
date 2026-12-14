import type { AppView } from '../types/quests';
import { playClick } from '../utils/soundFx';

interface TopBarProps {
  activeView: AppView;
  isInQuest: boolean;
  onSelectView: (view: AppView) => void;
  onPlayClick: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'Accueil' },
  { id: 'quests', label: 'Mes Quêtes' },
  { id: 'worlds', label: 'Les 5 Îles' },
  { id: 'trophies', label: 'Trophées' },
];

export function TopBar({
  activeView,
  isInQuest,
  onSelectView,
  onPlayClick,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#0B1221]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => {
            playClick();
            onSelectView('home');
          }}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-amber-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded"
        >
          NuméQuête
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-semibold"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = !isInQuest && activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  playClick();
                  onSelectView(item.id);
                }}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-amber-300 border-amber-400'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary tactile CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              playClick();
              onPlayClick();
            }}
            className="px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            {isInQuest ? 'Quitter la quête' : 'Jouer'}
          </button>
        </div>
      </div>
    </header>
  );
}
