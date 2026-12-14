import { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Star } from 'lucide-react';
import { ALL_QUESTS, ASSETS, GRADE_LEVELS } from '../data/curriculum';
import type { AppView, GradeLevel, PlayerProgress } from '../types/quests';
import {
  getGradeStats,
  getPlayerRankLabel,
  getWorldMasteryStats,
} from '../utils/progression';
import { playClick } from '../utils/soundFx';
import { IllustratedImage } from './IllustratedImage';

interface TrophiesViewProps {
  progress: PlayerProgress;
  onSelectGrade: (grade: GradeLevel) => void;
  onSelectView: (view: AppView) => void;
  onResetProgress: () => void;
}

export function TrophiesView({
  progress,
  onSelectGrade,
  onSelectView,
  onResetProgress,
}: TrophiesViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const worldStats = getWorldMasteryStats(progress, ALL_QUESTS);
  const w1Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 1));
  const w2Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 2));
  const w3Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 3));
  const w4Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 4));
  const w5Stats = getWorldMasteryStats(progress, ALL_QUESTS.filter((q) => q.worldId === 5));
  const rankLabel = getPlayerRankLabel(progress.xp);

  const islandSummaries = [
    { id: 1, name: 'Île 1', stats: w1Stats },
    { id: 2, name: 'Île 2', stats: w2Stats },
    { id: 3, name: 'Île 3', stats: w3Stats },
    { id: 4, name: 'Île 4', stats: w4Stats },
    { id: 5, name: 'Île 5', stats: w5Stats },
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

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={progress.xp === 0 && worldStats.completedCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-white/10 hover:bg-white/15 disabled:opacity-40 disabled:pointer-events-none rounded-xl transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Effacer mes scores</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-200 font-medium">
                Tout remettre à zéro ?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmingReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg whitespace-nowrap"
              >
                Oui, effacer
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-white/10 hover:bg-white/15 rounded-lg whitespace-nowrap"
              >
                Non
              </button>
            </div>
          )}
        </div>

        {/* Owl Rank Hero Card */}
        <section className="bg-[#131E36] border border-amber-400/30 rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-400/50 shrink-0 bg-[#0B1221]">
                <IllustratedImage
                  src={ASSETS.companionOwl}
                  alt="Chouette exploratrice de ton équipe"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300">
                  Ma salle des trophées
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                  {rankLabel}
                </h1>
                <p className="text-sm text-slate-300 mt-1 tabular-nums">
                  {progress.xp} XP · {worldStats.totalStars} / {worldStats.maxStars} étoiles gagnées
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                onSelectView('quests');
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap self-stretch sm:self-start md:self-center"
            >
              <span>Gagner plus d’étoiles</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-4 border-t border-white/10">
            {islandSummaries.map((item) => (
              <div
                key={item.id}
                className="px-3 py-2 rounded-xl bg-[#0B1221]/70 border border-white/10 flex items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <span className="font-semibold text-slate-200">{item.name}</span>
                <span className="font-bold text-amber-300 tabular-nums">
                  {item.stats.totalStars}/{item.stats.maxStars} ★
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Per-Grade Cards across all active islands */}
        <section
          aria-label="Étoiles par classe"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
        >
          {GRADE_LEVELS.map((grade) => {
            const stats = getGradeStats(progress, grade.id, ALL_QUESTS);
            const pct =
              stats.maxStars > 0
                ? Math.round((stats.totalStars / stats.maxStars) * 100)
                : 0;
            const isCurrent = progress.selectedGrade === grade.id;

            return (
              <div
                key={grade.id}
                className={`p-5 rounded-2xl bg-[#131E36] border flex flex-col justify-between gap-4 ${
                  isCurrent ? 'border-amber-400/60' : 'border-white/10'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">
                        {grade.label}
                      </h2>
                      <p className="text-xs text-slate-400">{grade.ageHint}</p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-300 font-bold text-sm tabular-nums">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span>
                        {stats.totalStars}/{stats.maxStars}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-2.5 bg-[#0B1221] rounded-full overflow-hidden mt-4">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-300 mt-2 tabular-nums">
                    {stats.completedCount} sur {stats.totalCount} quêtes réussies
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onSelectGrade(grade.id);
                    onSelectView('quests');
                  }}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1A2947] hover:bg-[#23365E] border border-white/15 rounded-xl transition-colors"
                >
                  Voir les quêtes {grade.label}
                </button>
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}
