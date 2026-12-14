import { ArrowLeft, ArrowRight, CheckCircle2, Star, Volume2 } from 'lucide-react';
import { ALL_QUESTS, GRADE_LEVELS, WORLD_ITEMS } from '../data/curriculum';
import type { AppView, GradeLevel, PlayerProgress, QuestId } from '../types/quests';
import { getGradeStats, getWorldMasteryStats } from '../utils/progression';
import { playClick, speakFrench } from '../utils/soundFx';

interface QuestsViewProps {
  progress: PlayerProgress;
  selectedWorldId: 1 | 2 | 3 | 4 | 5;
  onSelectWorld: (worldId: 1 | 2 | 3 | 4 | 5) => void;
  onSelectGrade: (grade: GradeLevel) => void;
  onStartQuest: (questId: QuestId) => void;
  onSelectView: (view: AppView) => void;
}

export function QuestsView({
  progress,
  selectedWorldId,
  onSelectWorld,
  onSelectGrade,
  onStartQuest,
  onSelectView,
}: QuestsViewProps) {
  const selectedGradeMeta =
    GRADE_LEVELS.find((g) => g.id === progress.selectedGrade) ?? GRADE_LEVELS[0];
  const worldMeta = WORLD_ITEMS.find((w) => w.id === selectedWorldId) ?? WORLD_ITEMS[0];
  const worldQuests = ALL_QUESTS.filter((q) => q.worldId === selectedWorldId);
  const gradeQuests = worldQuests.filter((q) => q.grade === progress.selectedGrade);
  const gradeStats = getGradeStats(progress, progress.selectedGrade, worldQuests);
  const w1Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 1));
  const w2Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 2));
  const w3Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 3));
  const w4Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 4));
  const w5Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 5));
  const isYoungLearner = progress.selectedGrade === 'CE1' || progress.selectedGrade === 'CE2';

  const islandSummary =
    selectedWorldId === 5
      ? 'Rédige des courriers clairs, joins tes fichiers sans erreur, choisis à qui répondre et travaille en équipe.'
      : selectedWorldId === 4
        ? 'Vise juste avec les meilleurs mots-clés, repère les publicités, inspecte les adresses web et vérifie plusieurs sources.'
        : selectedWorldId === 3
          ? 'Dessine des affiches, mets en page tes textes, ajuste tes images et calcule dans de vrais tableaux.'
          : selectedWorldId === 2
            ? 'Apprends à prendre soin de l’ordinateur, protéger tes secrets et respecter les autres.'
            : selectedGradeMeta.focusSummary;

  const islandTabs: Array<{
    id: 1 | 2 | 3 | 4 | 5;
    label: string;
    stars: string;
    activeClass: string;
  }> = [
    {
      id: 1,
      label: 'Île 1 · L’Atelier',
      stars: `${w1Stats.totalStars}/${w1Stats.maxStars} ★`,
      activeClass: 'bg-amber-400 text-slate-950 shadow-sm',
    },
    {
      id: 2,
      label: 'Île 2 · Le Phare',
      stars: `${w2Stats.totalStars}/${w2Stats.maxStars} ★`,
      activeClass: 'bg-emerald-400 text-slate-950 shadow-sm',
    },
    {
      id: 3,
      label: 'Île 3 · Les Arts',
      stars: `${w3Stats.totalStars}/${w3Stats.maxStars} ★`,
      activeClass: 'bg-sky-400 text-slate-950 shadow-sm',
    },
    {
      id: 4,
      label: 'Île 4 · Observatoire',
      stars: `${w4Stats.totalStars}/${w4Stats.maxStars} ★`,
      activeClass: 'bg-violet-400 text-slate-950 shadow-sm',
    },
    {
      id: 5,
      label: 'Île 5 · Le Port',
      stars: `${w5Stats.totalStars}/${w5Stats.maxStars} ★`,
      activeClass: 'bg-rose-400 text-slate-950 shadow-sm',
    },
  ];

  return (
    <main className="flex-1 bg-[#0B1221] bg-atlas-grid text-slate-100 py-5 sm:py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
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

          <p className="text-xs sm:text-sm font-semibold text-amber-300 tabular-nums">
            Île {selectedWorldId} · {gradeStats.totalStars}/{gradeStats.maxStars} étoiles en {progress.selectedGrade}
          </p>
        </div>

        {/* Island & Class Picker */}
        <section className="bg-[#131E36] border border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-7 shadow-xl space-y-4 sm:space-y-5">
          {/* Island Tabs */}
          <div
            role="tablist"
            aria-label="Choisir une île ouverte"
            className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap items-center gap-2 pb-4 border-b border-white/10"
          >
            {islandTabs.map((tab) => {
              const isSelected = selectedWorldId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    playClick();
                    onSelectWorld(tab.id);
                  }}
                  className={`${
                    tab.id === 5 ? 'col-span-2 sm:col-span-1' : ''
                  } px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all flex items-center justify-between lg:justify-start gap-2 min-w-0 ${
                    isSelected
                      ? tab.activeClass
                      : 'bg-[#1A2947] text-slate-200 hover:text-white hover:bg-[#23365E]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  <span
                    className={`text-[11px] sm:text-xs font-semibold tabular-nums shrink-0 ${
                      isSelected ? 'text-slate-900/80' : 'text-slate-400'
                    }`}
                  >
                    ({tab.stars})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Île {selectedWorldId} · {worldMeta.title} · {selectedGradeMeta.ageHint}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Mes quêtes en {selectedGradeMeta.label}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 mt-1.5 max-w-2xl">
                {islandSummary}
              </p>
            </div>

            {isYoungLearner && (
              <button
                type="button"
                onClick={() =>
                  speakFrench(
                    `Mes quêtes sur ${worldMeta.title} en ${selectedGradeMeta.label}. ${islandSummary}`
                  )
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors self-start lg:self-center whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Écouter</span>
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Choisir ma classe"
            className="grid grid-cols-3 sm:grid-cols-5 lg:flex lg:flex-wrap items-center gap-2 pt-2 border-t border-white/10"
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
                  className={`px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all flex flex-col sm:flex-row items-center justify-center sm:gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-[#1A2947] text-slate-200 hover:text-white hover:bg-[#23365E]'
                  }`}
                >
                  <span>{grade.label}</span>
                  <span
                    className={`text-[11px] sm:text-xs font-medium ${
                      isSelected ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    ({grade.ageHint})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Only the 2 quests for the active world x grade */}
        <section
          aria-label={`Quêtes disponibles sur l'île ${selectedWorldId} en ${progress.selectedGrade}`}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
        >
          {gradeQuests.map((quest) => {
            const record = progress.results[quest.id];
            const stars = record?.stars ?? 0;

            return (
              <article
                key={quest.id}
                className="flex flex-col justify-between p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-[#131E36] border border-white/15 hover:border-amber-400/60 transition-colors shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-semibold text-sky-300">
                      Quête {quest.orderInGrade} · {quest.mechanicLabel}
                    </span>
                    <div
                      className="flex items-center gap-1 shrink-0"
                      aria-label={`${stars} étoiles sur 3`}
                    >
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-5 h-5 ${
                            s <= stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {quest.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">
                    {quest.shortGoal}
                  </p>

                  <ul className="mt-4 sm:mt-5 space-y-2">
                    {quest.skillsValidated.map((skill) => (
                      <li
                        key={skill}
                        className="flex items-start gap-2.5 text-sm text-slate-200"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 sm:mt-7 pt-4 sm:pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-300 tabular-nums">
                    {record
                      ? `Meilleur score : ${record.bestScore}/${record.maxScore}`
                      : `Environ ${quest.estimatedMinutes} minutes`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onStartQuest(quest.id);
                    }}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl sm:rounded-2xl transition-all whitespace-nowrap shrink-0"
                  >
                    <span>{record ? 'Rejouer' : 'Jouer'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
