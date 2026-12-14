import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Folder,
  MousePointerClick,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../../data/curriculum';
import {
  playClick,
  playHint,
  playSuccess,
  speakFrench,
  stopSpeaking,
} from '../../utils/soundFx';
import { IllustratedImage } from '../IllustratedImage';

interface Ce1BureauProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

interface HardwareHotspot {
  id: 'printer' | 'monitor' | 'keyboard' | 'headphones' | 'tower' | 'mouse';
  label: string;
  xPercent: number;
  yPercent: number;
}

const HARDWARE_HOTSPOTS: HardwareHotspot[] = [
  { id: 'printer', label: 'Imprimante', xPercent: 21, yPercent: 52 },
  { id: 'monitor', label: 'Écran', xPercent: 50, yPercent: 36 },
  { id: 'keyboard', label: 'Clavier', xPercent: 50, yPercent: 73 },
  { id: 'headphones', label: 'Casque', xPercent: 70, yPercent: 53 },
  { id: 'tower', label: 'La tour', xPercent: 83, yPercent: 44 },
  { id: 'mouse', label: 'Souris', xPercent: 77, yPercent: 73 },
];

const BUREAU_MISSIONS = [
  {
    prompt: 'Montre ce qui sert à regarder tes dessins et tes histoires, comme une télé.',
    target: 'monitor' as const,
    explanation: 'C’est l’écran ! Il montre tes dessins, tes textes et tes jeux.',
  },
  {
    prompt: 'Montre l’objet plein de boutons qui sert à écrire ton prénom et des chiffres.',
    target: 'keyboard' as const,
    explanation: 'C’est le clavier ! Tu appuies sur ses touches pour écrire des mots et des nombres.',
  },
  {
    prompt: 'Montre ce que tu bouges avec ta main pour déplacer la petite flèche.',
    target: 'mouse' as const,
    explanation: 'C’est la souris ! Quand tu la bouges, la petite flèche bouge aussi sur l’écran.',
  },
  {
    prompt: 'Montre la machine qui sort ton dessin sur une vraie feuille de papier.',
    target: 'printer' as const,
    explanation: 'C’est l’imprimante ! Elle imprime ton travail sur une feuille.',
  },
  {
    prompt: 'Montre la grande boîte qui sert de moteur pour faire marcher tout l’ordinateur.',
    target: 'tower' as const,
    explanation: 'C’est la tour (on l’appelle aussi l’unité centrale) : c’est le moteur de l’ordinateur.',
  },
  {
    prompt: 'Montre ce que tu mets sur tes oreilles pour écouter une histoire tout seul.',
    target: 'headphones' as const,
    explanation: 'C’est le casque ! Il envoie le son dans tes oreilles sans faire de bruit autour.',
  },
];

export function Ce1BureauQuest({ onStepAdvance, onComplete }: Ce1BureauProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    chosenId: HardwareHotspot['id'];
    chosenLabel: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const mission = BUREAU_MISSIONS[idx];

  const handleSelect = (hotspot: HardwareHotspot) => {
    if (feedback) return;
    stopSpeaking();
    const isCorrect = hotspot.id === mission.target;
    const nextScore = isCorrect ? score + 1 : score;
    setScore(nextScore);
    if (isCorrect) {
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({
      correct: isCorrect,
      chosenId: hotspot.id,
      chosenLabel: hotspot.label,
      message: mission.explanation,
    });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= BUREAU_MISSIONS.length) {
      onComplete(score, BUREAU_MISSIONS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1">
            Image {idx + 1} sur {BUREAU_MISSIONS.length}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {mission.prompt}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Touche directement le dessin ou appuie sur un grand bouton dessous.
          </p>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(mission.prompt)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      {/* Compact bright illustration screen so 2x3 large CE1 buttons + feedback fit comfortably */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-xl aspect-[16/9] max-w-xl mx-auto">
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <IllustratedImage
            src={ASSETS.deskHardware}
            alt="Dessin d'un ordinateur avec écran, clavier, souris, imprimante, casque et tour"
            className="w-full h-full object-cover"
          />
          {HARDWARE_HOTSPOTS.map((spot) => {
            const isTarget = spot.id === mission.target;
            const isRevealedCorrect = Boolean(feedback) && isTarget;
            const isWrongChoice =
              Boolean(feedback) && !feedback?.correct && feedback?.chosenId === spot.id;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleSelect(spot)}
                disabled={Boolean(feedback)}
                aria-label={`Choisir : ${spot.label}`}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute w-8 h-8 sm:w-11 sm:h-11 rounded-full border-2 flex items-center justify-center font-display text-sm sm:text-base font-bold shadow-lg transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isRevealedCorrect
                    ? 'bg-emerald-500 border-white text-slate-950 scale-110'
                    : isWrongChoice
                      ? 'bg-amber-500 border-white text-slate-950'
                      : 'bg-[#131E36]/95 border-amber-300 text-amber-300 hover:scale-110 hover:bg-amber-400 hover:text-slate-950'
                }`}
              >
                {isRevealedCorrect ? '✓' : isWrongChoice ? '✗' : '?'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Big friendly 2x3 buttons for 6-8 year olds */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto">
        {HARDWARE_HOTSPOTS.map((spot) => {
          const isTarget = Boolean(feedback) && spot.id === mission.target;
          const isWrongChoice =
            Boolean(feedback) && !feedback?.correct && feedback?.chosenId === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleSelect(spot)}
              className={`px-3 sm:px-4 py-2.5 text-sm sm:text-base font-bold rounded-xl border transition-colors sm:whitespace-nowrap ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : isWrongChoice
                    ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                    : 'bg-[#1A2947] border-white/15 text-white hover:border-amber-400 hover:bg-[#23365E]'
              }`}
            >
              {spot.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-2xl mx-auto ${
            feedback.correct
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
              : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.correct ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <p className="font-bold text-sm text-white">
                {feedback.correct
                  ? `Bravo ! Tu as trouvé : ${feedback.chosenLabel}.`
                  : `Tu as choisi ${feedback.chosenLabel}. Regarde le rond vert !`}
              </p>
              <p className="text-sm mt-0.5 text-slate-200">{feedback.message}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl transition-colors whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= BUREAU_MISSIONS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

interface Ce1ClavierProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const KEY_CHALLENGES = [
  {
    prompt: 'Tu veux aller à la ligne en dessous pour écrire ton prénom. Sur quelle touche appuies-tu ?',
    target: 'Entrée',
    options: [
      { id: 'Espace', label: 'Espace', hint: 'La grande barre tout en bas' },
      { id: 'Entrée', label: 'Entrée ↵', hint: 'Grosse touche à droite' },
      { id: 'Effacer', label: 'Effacer ⌫', hint: 'Flèche qui recule' },
      { id: 'Majuscule', label: 'Majuscule ⇧', hint: 'Flèche qui monte' },
    ],
    explanation: 'La touche Entrée fait passer à la ligne en dessous !',
  },
  {
    prompt: 'Oups ! Tu as écrit « bonjjjour » avec trop de j. Quelle touche efface la lettre en trop ?',
    target: 'Effacer',
    options: [
      { id: 'Espace', label: 'Espace', hint: 'La grande barre tout en bas' },
      { id: 'Entrée', label: 'Entrée ↵', hint: 'Grosse touche à droite' },
      { id: 'Effacer', label: 'Effacer ⌫', hint: 'Flèche qui recule' },
      { id: 'Majuscule', label: 'Majuscule ⇧', hint: 'Flèche qui monte' },
    ],
    explanation: 'La touche Effacer enlève la dernière lettre que tu viens d’écrire.',
  },
  {
    prompt: 'Pour ne pas écrire « lechatdort » tout collé, quelle touche met un trou entre deux mots ?',
    target: 'Espace',
    options: [
      { id: 'Espace', label: 'Espace', hint: 'La grande barre tout en bas' },
      { id: 'Entrée', label: 'Entrée ↵', hint: 'Grosse touche à droite' },
      { id: 'Effacer', label: 'Effacer ⌫', hint: 'Flèche qui recule' },
      { id: 'Majuscule', label: 'Majuscule ⇧', hint: 'Flèche qui monte' },
    ],
    explanation: 'La grande barre Espace sépare les mots pour qu’on puisse bien lire !',
  },
  {
    prompt: 'Pour écrire une GRANDE lettre (majuscule) au début de ton prénom, quelle touche utilises-tu ?',
    target: 'Majuscule',
    options: [
      { id: 'Espace', label: 'Espace', hint: 'La grande barre tout en bas' },
      { id: 'Entrée', label: 'Entrée ↵', hint: 'Grosse touche à droite' },
      { id: 'Effacer', label: 'Effacer ⌫', hint: 'Flèche qui recule' },
      { id: 'Majuscule', label: 'Majuscule ⇧', hint: 'Flèche qui monte' },
    ],
    explanation: 'La touche Majuscule permet d’écrire une grande lettre.',
  },
];

export function Ce1ClavierQuest({ onStepAdvance, onComplete }: Ce1ClavierProps) {
  const totalSteps = KEY_CHALLENGES.length + 2;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [clickCount, setClickCount] = useState(0);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const isMouseStep = idx >= KEY_CHALLENGES.length;
  const mouseMode = idx === KEY_CHALLENGES.length ? 'single' : 'double';

  const currentPrompt = !isMouseStep
    ? KEY_CHALLENGES[idx].prompt
    : mouseMode === 'single'
      ? 'Défi Souris 1 : Appuie 1 seule fois sur le gros bouton jaune !'
      : 'Défi Souris 2 : Clique 2 fois très vite sur le dossier « Mes Dessins » pour l’ouvrir !';

  const handleKeyOption = (optId: string) => {
    if (feedback) return;
    stopSpeaking();
    const challenge = KEY_CHALLENGES[idx];
    const ok = optId === challenge.target;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: challenge.explanation });
  };

  const handleSingleClickChallenge = () => {
    if (feedback) return;
    stopSpeaking();
    setScore((s) => s + 1);
    playSuccess();
    setFeedback({
      correct: true,
      message: 'Bravo ! Un seul clic suffit pour appuyer sur un bouton.',
    });
  };

  const handleDoubleClickTarget = () => {
    if (feedback) return;
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    playClick();
    if (nextCount >= 2) {
      stopSpeaking();
      setScore((s) => s + 1);
      playSuccess();
      setFeedback({
        correct: true,
        message: 'Super ! Cliquer 2 fois vite (double-clic) ouvre un dossier !',
      });
    }
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= totalSteps) {
      onComplete(score, totalSteps);
      return;
    }
    setFeedback(null);
    setClickCount(0);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1">
            Défi {idx + 1} sur {totalSteps}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {currentPrompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(currentPrompt)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      {!isMouseStep ? (
        <div className="grid sm:grid-cols-2 gap-4 pt-1">
          {KEY_CHALLENGES[idx].options.map((opt) => {
            const isTarget = feedback && opt.id === KEY_CHALLENGES[idx].target;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleKeyOption(opt.id)}
                className={`p-5 rounded-2xl border text-left transition-all ${
                  isTarget
                    ? 'bg-emerald-500/20 border-emerald-400'
                    : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E]'
                }`}
              >
                <span className="inline-block font-mono text-lg font-bold px-3.5 py-1.5 rounded-xl bg-[#0B1221] border border-white/20 text-amber-300">
                  {opt.label}
                </span>
                <p className="text-sm text-slate-200 mt-2.5">{opt.hint}</p>
              </button>
            );
          })}
        </div>
      ) : mouseMode === 'single' ? (
        <div className="p-10 rounded-2xl bg-[#1A2947] border border-white/15 flex flex-col items-center justify-center gap-4">
          <MousePointerClick className="w-9 h-9 text-amber-300" aria-hidden="true" />
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={handleSingleClickChallenge}
            className="px-7 py-4 text-lg font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 active:border-b-0 active:translate-y-[3px] rounded-2xl shadow-lg transition-all"
          >
            Cliquer 1 fois ici
          </button>
        </div>
      ) : (
        <div className="p-10 rounded-2xl bg-[#1A2947] border border-white/15 flex flex-col items-center justify-center gap-4">
          <button
            type="button"
            disabled={Boolean(feedback)}
            onClick={handleDoubleClickTarget}
            className="flex flex-col items-center gap-2 px-10 py-6 rounded-2xl bg-[#131E36] border-2 border-white/20 hover:border-amber-400 active:scale-95 transition-all"
          >
            <Folder className="w-14 h-14 text-amber-400 fill-amber-400/20" aria-hidden="true" />
            <span className="text-lg font-bold text-white">Mes Dessins</span>
            <span className="text-sm text-slate-300 tabular-nums">
              Clics faits : {clickCount} / 2
            </span>
          </button>
        </div>
      )}

      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            feedback.correct
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
              : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.correct ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <p className="text-sm sm:text-base font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= totalSteps ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
