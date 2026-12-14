import { ArrowRight, Award, Compass, Gamepad2, Map } from 'lucide-react';
import { ALL_QUESTS, ASSETS, GRADE_LEVELS } from '../data/curriculum';
import type { AppView, GradeLevel, PlayerProgress, QuestId } from '../types/quests';
import {
  getGradeStats,
  getPlayerRankLabel,
  getWorldMasteryStats,
} from '../utils/progression';
import { playClick } from '../utils/soundFx';
import { IllustratedImage } from './IllustratedImage';

interface LandingViewProps {
  progress: PlayerProgress;
  selectedWorldId: 1 | 2 | 3 | 4 | 5;
  onSelectWorld: (worldId: 1 | 2 | 3 | 4 | 5) => void;
  onSelectGrade: (grade: GradeLevel) => void;
  onStartQuest: (questId: QuestId) => void;
  onSelectView: (view: AppView) => void;
}

export function LandingView({
  progress,
  selectedWorldId,
  onSelectWorld,
  onSelectGrade,
  onStartQuest,
  onSelectView,
}: LandingViewProps) {
  const selectedGradeMeta =
    GRADE_LEVELS.find((g) => g.id === progress.selectedGrade) ?? GRADE_LEVELS[0];
  const gradeWorldQuests = ALL_QUESTS.filter(
    (q) => q.worldId === selectedWorldId && q.grade === progress.selectedGrade
  );
  const gradeStats = getGradeStats(progress, progress.selectedGrade, ALL_QUESTS);
  const worldStats = getWorldMasteryStats(progress, ALL_QUESTS);
  const rankLabel = getPlayerRankLabel(progress.xp);

  const heroSrc =
    selectedWorldId === 5
      ? ASSETS.worldPort
      : selectedWorldId === 4
        ? ASSETS.worldObservatoire
        : selectedWorldId === 3
          ? ASSETS.worldArts
          : selectedWorldId === 2
            ? ASSETS.worldPhare
            : ASSETS.heroArchipelago;

  const heroAlt =
    selectedWorldId === 5
      ? 'Île du Port des Messagers éclairée aux lanternes au crépuscule'
      : selectedWorldId === 4
        ? 'Île de L’Observatoire du Web sous un ciel étoilé au crépuscule'
        : selectedWorldId === 3
          ? 'Île de L’Atelier des Arts éclairée aux lanternes au crépuscule'
          : selectedWorldId === 2
            ? 'Île du Phare du Gardien éclairée au crépuscule'
            : 'Archipel flottant de cinq îles illustrées au crépuscule doré';

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#0B1221] bg-atlas-grid text-slate-100">
      <main className="py-4 sm:py-6 lg:py-7">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          {/* 1. Focused Adventure Hero with Grade + Island Pickers */}
          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#0E172A] shadow-2xl">
            {/* Mobile-only clean visual banner so artwork is clearly visible above controls */}
            <div className="relative h-28 xs:h-32 sm:h-48 md:hidden overflow-hidden">
              <IllustratedImage
                src={heroSrc}
                alt={heroAlt}
                fallbackTitle="Archipel NuméQuête"
                className={`w-full h-full object-cover object-center ${
                  selectedWorldId === 2 ? 'scale-[1.06]' : ''
                }`}
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0E172A] via-[#0E172A]/25 to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="relative md:min-h-[380px] lg:min-h-[410px] xl:min-h-[435px] flex items-center">
              {/* Desktop/Tablet atmospheric full-bleed artwork */}
              <IllustratedImage
                src={heroSrc}
                alt={heroAlt}
                fallbackTitle="Archipel NuméQuête"
                className={`hidden md:block absolute inset-0 w-full h-full object-cover object-right ${
                  selectedWorldId === 2 ? 'scale-[1.06]' : ''
                }`}
              />
              <div
                className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0B1221] via-[#0B1221]/92 lg:via-[#0B1221]/88 to-transparent"
                aria-hidden="true"
              />

              <div className="relative z-10 w-full md:w-8/12 lg:w-7/12 p-4 sm:p-7 lg:p-9 xl:p-11">
                <p className="text-xs sm:text-sm font-semibold text-amber-300 mb-1 sm:mb-2">
                  Bonjour l’explorateur !
                </p>
                <h1 className="font-display text-2xl sm:text-4xl xl:text-[2.75rem] font-bold tracking-tight text-white leading-[1.1] text-balance mb-2 sm:mb-3">
                  Explore les 5 Îles du Numérique
                </h1>
                <p className="text-xs sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-lg mb-3.5 sm:mb-5">
                  Choisis ta classe et ton île, puis joue aux mini-jeux pour gagner des étoiles !
                </p>

                {/* Step 1 & Step 2 responsive pickers */}
                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                  <div>
                    <p className="text-xs font-semibold text-slate-300 mb-1">
                      1. Quelle est ta classe ? ({selectedGradeMeta.ageHint})
                    </p>
                    <div
                      role="group"
                      aria-label="Sélection de ta classe"
                      className="grid grid-cols-5 sm:inline-flex items-center gap-1 p-1 bg-[#0B1221]/85 border border-white/15 rounded-xl sm:rounded-2xl w-full sm:w-auto"
                    >
                      {GRADE_LEVELS.map((grade) => {
                        const isSelected = progress.selectedGrade === grade.id;
                        return (
                          <button
                            key={grade.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              playClick();
                              onSelectGrade(grade.id);
                            }}
                            className={`px-1.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                              isSelected
                                ? 'bg-amber-400 text-slate-950 shadow-sm'
                                : 'text-slate-200 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {grade.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-300 mb-1">
                      2. Choisis ton île ouverte
                    </p>
                    <div
                      role="group"
                      aria-label="Sélection de l'île"
                      className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 p-1.5 sm:p-1 bg-[#0B1221]/85 border border-white/15 rounded-xl sm:rounded-2xl w-full sm:w-auto"
                    >
                      <button
                        type="button"
                        aria-pressed={selectedWorldId === 1}
                        onClick={() => {
                          playClick();
                          onSelectWorld(1);
                        }}
                        className={`px-2 sm:px-3 py-1.5 text-xs sm:text-[13px] font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                          selectedWorldId === 1
                            ? 'bg-amber-400 text-slate-950 shadow-sm'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        Île 1 · L’Atelier
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedWorldId === 2}
                        onClick={() => {
                          playClick();
                          onSelectWorld(2);
                        }}
                        className={`px-2 sm:px-3 py-1.5 text-xs sm:text-[13px] font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                          selectedWorldId === 2
                            ? 'bg-emerald-400 text-slate-950 shadow-sm'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        Île 2 · Le Phare
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedWorldId === 3}
                        onClick={() => {
                          playClick();
                          onSelectWorld(3);
                        }}
                        className={`px-2 sm:px-3 py-1.5 text-xs sm:text-[13px] font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                          selectedWorldId === 3
                            ? 'bg-sky-400 text-slate-950 shadow-sm'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        Île 3 · Les Arts
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedWorldId === 4}
                        onClick={() => {
                          playClick();
                          onSelectWorld(4);
                        }}
                        className={`px-2 sm:px-3 py-1.5 text-xs sm:text-[13px] font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                          selectedWorldId === 4
                            ? 'bg-violet-400 text-slate-950 shadow-sm'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        Île 4 · Observatoire
                      </button>
                      <button
                        type="button"
                        aria-pressed={selectedWorldId === 5}
                        onClick={() => {
                          playClick();
                          onSelectWorld(5);
                        }}
                        className={`col-span-2 sm:col-span-1 px-2 sm:px-3 py-1.5 text-xs sm:text-[13px] font-bold rounded-lg sm:rounded-xl transition-all whitespace-nowrap text-center ${
                          selectedWorldId === 5
                            ? 'bg-rose-400 text-slate-950 shadow-sm'
                            : 'text-slate-200 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        Île 5 · Le Port
                      </button>
                    </div>
                  </div>
                </div>

                {/* Single clear Primary Action + Direct Quests Link */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3.5">
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => {
                      playClick();
                      onStartQuest(gradeWorldQuests[0]?.id ?? 'ce1-bureau');
                    }}
                    className="inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-2.5 sm:py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl sm:rounded-2xl shadow-lg transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                  >
                    <span>
                      Jouer · Île {selectedWorldId} ({progress.selectedGrade})
                    </span>
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onSelectView('quests');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl sm:rounded-2xl transition-colors whitespace-nowrap"
                  >
                    <span>Voir mes quêtes</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Three Clear Navigation Portals */}
          <section aria-label="Où veux-tu aller ?" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => {
                playClick();
                onSelectView('quests');
              }}
              className="group text-left p-5 sm:p-6 rounded-2xl bg-[#131E36] border border-amber-400/35 hover:border-amber-400 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                    <Gamepad2 className="w-5 h-5 text-amber-300" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-amber-300 tabular-nums">
                    {gradeStats.totalStars}/{gradeStats.maxStars} ★
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Mes Quêtes {progress.selectedGrade}
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  Toutes les îles (1 à 5) disponibles ({selectedGradeMeta.ageHint}).
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 group-hover:translate-x-0.5 transition-transform">
                <span>Choisir un jeu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                onSelectView('worlds');
              }}
              className="group text-left p-5 sm:p-6 rounded-2xl bg-[#131E36] border border-white/10 hover:border-sky-400/60 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center">
                    <Map className="w-5 h-5 text-sky-300" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-emerald-400">
                    5 îles ouvertes
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Les 5 Îles de l’Archipel
                </h2>
                <p className="text-sm text-slate-300 mt-1">
                  L’Atelier, Le Phare, Les Arts, L’Observatoire et Le Port des Messagers sont ouverts !
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-300 group-hover:translate-x-0.5 transition-transform">
                <span>Voir la carte</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                onSelectView('trophies');
              }}
              className="group sm:col-span-2 lg:col-span-1 text-left p-5 sm:p-6 rounded-2xl bg-[#131E36] border border-white/10 hover:border-emerald-400/60 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden border border-amber-400/40 bg-[#0B1221]">
                    <IllustratedImage
                      src={ASSETS.companionOwl}
                      alt="Chouette exploratrice"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-semibold text-emerald-400 tabular-nums">
                    {progress.xp} XP
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <span>Mes Trophées</span>
                  <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
                </h2>
                <p className="text-sm text-slate-300 mt-1 tabular-nums">
                  {rankLabel} · {worldStats.totalStars}/{worldStats.maxStars} étoiles.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300 group-hover:translate-x-0.5 transition-transform">
                <span>Ouvrir mon carnet</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#080E1A]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-4 text-xs sm:text-sm text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <Compass className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="font-display font-bold text-white">NuméQuête</span>
            <span aria-hidden="true">·</span>
            <span>Jeux numériques du CE1 à la 6ème</span>
          </div>
          <span>Progression enregistrée automatiquement sur cet appareil</span>
        </div>
      </footer>
    </div>
  );
}
