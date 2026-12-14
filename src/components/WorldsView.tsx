import { ArrowLeft, ArrowRight, Map, Sparkles } from 'lucide-react';
import { ALL_QUESTS, ASSETS, WORLD_ITEMS } from '../data/curriculum';
import type { AppView, PlayerProgress } from '../types/quests';
import { getWorldMasteryStats } from '../utils/progression';
import { playClick } from '../utils/soundFx';
import { IllustratedImage } from './IllustratedImage';

interface WorldsViewProps {
  progress: PlayerProgress;
  onEnterWorld: (worldId: 1 | 2 | 3 | 4 | 5) => void;
  onSelectView: (view: AppView) => void;
}

export function WorldsView({
  progress,
  onEnterWorld,
  onSelectView,
}: WorldsViewProps) {
  const firstFour = WORLD_ITEMS.filter((w) => w.id <= 4);
  const fifthWorld = WORLD_ITEMS.find((w) => w.id === 5);

  const renderEnterId = (id: number): 1 | 2 | 3 | 4 | 5 => {
    if (id === 5) return 5;
    if (id === 4) return 4;
    if (id === 3) return 3;
    if (id === 2) return 2;
    return 1;
  };

  const getAccentClasses = (id: number) => {
    switch (id) {
      case 5:
        return {
          border: 'border-rose-400/45',
          button: 'bg-rose-400 hover:bg-rose-300 border-rose-600',
        };
      case 4:
        return {
          border: 'border-violet-400/45',
          button: 'bg-violet-400 hover:bg-violet-300 border-violet-600',
        };
      case 3:
        return {
          border: 'border-sky-400/45',
          button: 'bg-sky-400 hover:bg-sky-300 border-sky-600',
        };
      case 2:
        return {
          border: 'border-emerald-400/45',
          button: 'bg-emerald-400 hover:bg-emerald-300 border-emerald-600',
        };
      default:
        return {
          border: 'border-amber-400/45',
          button: 'bg-amber-400 hover:bg-amber-300 border-amber-600',
        };
    }
  };

  return (
    <main className="flex-1 bg-[#0B1221] bg-atlas-grid text-slate-100 py-5 sm:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              playClick();
              onSelectView('home');
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-amber-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </button>
        </div>

        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-amber-300 mb-1.5 flex items-center gap-2">
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>La carte complète de l’archipel</span>
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            Les 5 Îles de l’aventure
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            Toutes les 5 îles sont ouvertes pour ta classe ({progress.selectedGrade}) : 50 quêtes interactives t’attendent à travers tout l’archipel !
          </p>
        </div>

        {/* Playable Islands 1 to 4 in balanced 2x2 grid */}
        <section aria-label="Îles 1 à 4" className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
          {firstFour.map((world) => {
            const worldQuests = ALL_QUESTS.filter((q) => q.worldId === world.id);
            const stats = getWorldMasteryStats(progress, worldQuests);
            const accent = getAccentClasses(world.id);

            return (
              <article
                key={world.id}
                className={`flex flex-col justify-between bg-[#131E36] border rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl ${accent.border}`}
              >
                <div className="p-2.5 sm:p-3 pb-0">
                  <div className="aspect-[16/9] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-slate-900 border border-white/10">
                    <IllustratedImage
                      src={world.imagePath ?? ASSETS.worldAtelier}
                      alt={`Illustration de ${world.title}`}
                      fallbackTitle={world.title}
                      className={`w-full h-full object-cover ${
                        world.id === 2 ? 'scale-[1.06]' : ''
                      }`}
                    />
                  </div>
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-emerald-400">
                      Île {world.id} · Ouverte maintenant · {world.gradeRange}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-white mt-1">
                      {world.title}
                    </h2>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                      {world.description}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {world.skillsPreview.map((skill) => (
                        <li key={skill} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                          <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm font-medium text-slate-200 tabular-nums">
                      {stats.completedCount}/{stats.totalCount} quêtes · {stats.totalStars}/{stats.maxStars} ★
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        onEnterWorld(renderEnterId(world.id));
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 border-b-4 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap ${accent.button}`}
                    >
                      <span>Explorer l’Île {world.id}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Featured 5th Finale Island: Wide Split Showcase */}
        {fifthWorld && (() => {
          const worldQuests = ALL_QUESTS.filter((q) => q.worldId === fifthWorld.id);
          const stats = getWorldMasteryStats(progress, worldQuests);
          const accent = getAccentClasses(fifthWorld.id);

          return (
            <article
              aria-label="Île 5 finale"
              className={`grid lg:grid-cols-12 items-stretch bg-[#131E36] border rounded-3xl overflow-hidden shadow-xl ${accent.border}`}
            >
              <div className="lg:col-span-6 p-3 lg:pr-0">
                <div className="aspect-[16/9] lg:aspect-auto lg:h-full w-full overflow-hidden rounded-2xl bg-slate-900 border border-white/10">
                  <IllustratedImage
                    src={fifthWorld.imagePath ?? ASSETS.worldPort}
                    alt={`Illustration de ${fifthWorld.title}`}
                    fallbackTitle={fifthWorld.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-emerald-400">
                    Île {fifthWorld.id} · Ouverte maintenant · {fifthWorld.gradeRange}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                    {fifthWorld.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">
                    {fifthWorld.description}
                  </p>
                  <ul className="mt-4 space-y-2">
                    {fifthWorld.skillsPreview.map((skill) => (
                      <li key={skill} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                        <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-200 tabular-nums">
                    {stats.completedCount}/{stats.totalCount} quêtes · {stats.totalStars}/{stats.maxStars} ★
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onEnterWorld(5);
                    }}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 border-b-4 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap ${accent.button}`}
                  >
                    <span>Explorer l’Île 5</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })()}
      </div>
    </main>
  );
}
