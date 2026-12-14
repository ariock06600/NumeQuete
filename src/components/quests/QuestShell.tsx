import { useEffect, useState, type ReactNode } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import type { QuestDefinition } from '../../types/quests';
import {
  isSoundEnabled,
  playClick,
  playVictory,
  setSoundEnabled,
} from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface QuestShellProps {
  quest: QuestDefinition;
  stepIndex: number;
  totalSteps: number;
  score: number;
  maxScore: number;
  finished: boolean;
  starsEarned: 0 | 1 | 2 | 3;
  xpAdded: number;
  hasNextQuest: boolean;
  onExit: () => void;
  onReplay: () => void;
  onNextQuest: () => void;
  children: ReactNode;
}

export function QuestShell({
  quest,
  stepIndex,
  totalSteps,
  score,
  maxScore,
  finished,
  starsEarned,
  xpAdded,
  hasNextQuest,
  onExit,
  onReplay,
  onNextQuest,
  children,
}: QuestShellProps) {
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  useEffect(() => {
    if (finished) {
      playVictory();
    }
  }, [finished]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playClick();
  };

  const progressPercent = finished
    ? 100
    : Math.min(100, Math.round((stepIndex / Math.max(1, totalSteps)) * 100));

  return (
    <div className="flex-1 bg-[#0B1221] bg-atlas-grid text-slate-100 py-3 sm:py-5 px-3 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Quest HUD Header */}
        <div className="bg-[#131E36] border border-white/15 rounded-2xl p-3.5 sm:p-4 mb-3.5 sm:mb-4 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-medium text-amber-300 truncate">
                Île {quest.worldId} · {quest.grade} · Quête {quest.orderInGrade} · {quest.mechanicLabel}
              </p>
              <h1 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                {quest.title}
              </h1>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 text-sm shrink-0">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundOn ? 'Couper les sons du jeu' : 'Activer les sons du jeu'}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition-colors"
              >
                {soundOn ? (
                  <Volume2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
                )}
              </button>
              <div className="flex items-center gap-5 sm:gap-6">
                <div className="text-right">
                  <p className="text-[11px] sm:text-xs text-slate-400">Étape</p>
                  <p className="font-semibold text-white tabular-nums">
                    {finished ? totalSteps : Math.min(stepIndex + 1, totalSteps)} / {totalSteps}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] sm:text-xs text-slate-400">Score</p>
                  <p className="font-semibold text-amber-300 tabular-nums">
                    {score} / {maxScore}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full h-2 sm:h-2.5 bg-[#0B1221] rounded-full overflow-hidden mt-3 sm:mt-4 border border-white/5">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Active Console Stage or Victory Card */}
        {!finished ? (
          <div className="bg-[#131E36] border border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl">
            {children}
          </div>
        ) : (
          <div className="bg-[#131E36] border border-amber-400/35 rounded-3xl p-6 sm:p-10 text-center max-w-2xl mx-auto shadow-2xl">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-amber-400/60 mx-auto mb-4 bg-[#0B1221]">
              <IllustratedImage
                src={ASSETS.companionOwl}
                alt="Chouette exploratrice félicitant le joueur"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-center gap-2 mb-4" aria-label={`${starsEarned} étoiles sur 3`}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-10 h-10 ${
                    s <= starsEarned
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-600'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <p className="text-sm font-semibold text-amber-300">
              {starsEarned === 3
                ? 'Exploit légendaire !'
                : starsEarned === 2
                  ? 'Belle traversée !'
                  : starsEarned === 1
                    ? 'Quête réussie !'
                    : 'Encore un essai pour décrocher tes étoiles !'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              {quest.title} terminée
            </h2>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto my-6 p-4 rounded-2xl bg-[#1A2947] border border-white/10">
              <div>
                <p className="text-xs text-slate-400">Score final</p>
                <p className="font-display text-2xl font-bold text-white tabular-nums">
                  {score} / {maxScore}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Expérience</p>
                <p className="font-display text-2xl font-bold text-emerald-400 tabular-nums">
                  +{xpAdded} XP
                </p>
              </div>
            </div>

            <div className="text-left bg-[#1A2947] border border-white/10 rounded-2xl p-4 sm:p-5 mb-8">
              <p className="text-xs font-semibold text-amber-300 mb-2.5">
                Pouvoirs débloqués dans cette quête :
              </p>
              <ul className="space-y-2">
                {quest.skillsValidated.map((skill) => (
                  <li key={skill} className="flex items-start gap-2 text-sm text-slate-200">
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onReplay();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-200 bg-white/10 hover:bg-white/15 rounded-xl transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Rejouer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onExit();
                }}
                className="px-4 py-2.5 text-sm font-semibold text-slate-200 bg-[#1A2947] border border-white/15 hover:bg-white/10 rounded-xl transition-colors whitespace-nowrap"
              >
                Retour aux quêtes
              </button>
              {hasNextQuest && (
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    onNextQuest();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-xl transition-all whitespace-nowrap"
                >
                  <span>Quête suivante</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
