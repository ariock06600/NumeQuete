import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Palette,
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

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

interface PosterTarget {
  id: string;
  label: string;
  prompt: string;
  xPercent: number;
  yPercent: number;
  explanation: string;
}

const POSTER_TARGETS: PosterTarget[] = [
  {
    id: 'brush',
    label: 'Le pinceau et la palette',
    prompt: 'Tu veux peindre un beau ciel bleu sur ton affiche. Clique sur l’outil pour peindre !',
    xPercent: 10,
    yPercent: 74,
    explanation: 'Bravo ! Le pinceau et les pots de peinture servent à choisir une couleur et dessiner.',
  },
  {
    id: 'title',
    label: 'Le grand titre coloré',
    prompt: 'Où est écrit le grand titre de l’affiche pour que tout le monde le voie de loin ?',
    xPercent: 56,
    yPercent: 33,
    explanation: 'Parfait ! Un titre écrit en gros et en couleurs aide à comprendre l’affiche tout de suite.',
  },
  {
    id: 'sun',
    label: 'Le dessin du soleil',
    prompt: 'Montre le dessin rond et jaune que tu as tracé dans le ciel de ton affiche !',
    xPercent: 37,
    yPercent: 59,
    explanation: 'Super ! Les formes rondes permettent de dessiner facilement un soleil ou un ballon.',
  },
  {
    id: 'flower',
    label: 'L’autocollant fleur qui sourit',
    prompt: 'Tu veux décorer le pré avec une image déjà prête. Clique sur la fleur qui sourit !',
    xPercent: 50,
    yPercent: 71,
    explanation: 'Exactement ! On peut insérer de jolis autocollants ou images pour illustrer une affiche.',
  },
  {
    id: 'eraser',
    label: 'La gomme et la flèche retour',
    prompt: 'Oups, tu as fait un trait en trop ! Sur quel outil cliques-tu pour effacer ou annuler ?',
    xPercent: 74,
    yPercent: 66,
    explanation: 'Bien vu ! La gomme ou la flèche retour répare les petites erreurs en un seul clic.',
  },
];

export function W3Ce1AfficheQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = POSTER_TARGETS[idx];

  const handleClickZone = (zoneId: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = zoneId === current.id;
    if (ok) {
      setScore((s) => s + 1);
      setFoundIds((prev) => [...prev, zoneId]);
      playSuccess();
      setFeedback({ correct: true, message: current.explanation });
    } else {
      playHint();
      setFeedback({
        correct: false,
        message: `Regarde bien le dessin : il fallait montrer « ${current.label} ».`,
      });
    }
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= POSTER_TARGETS.length) {
      onComplete(score, POSTER_TARGETS.length);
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
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <Palette className="w-4 h-4" aria-hidden="true" />
            <span>Mission {idx + 1} sur {POSTER_TARGETS.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.prompt, 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-xl aspect-[16/9] max-w-xl mx-auto">
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <IllustratedImage
            src={ASSETS.w3Ce1Poster}
            alt="Tablette créative avec pinceau, grand titre Fête de l'école, soleil, fleur et gomme"
            className="w-full h-full object-cover"
          />
          {POSTER_TARGETS.map((zone) => {
            const isFound = foundIds.includes(zone.id);
            const showHighlight = feedback && zone.id === current.id;
            return (
              <button
                key={zone.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleClickZone(zone.id)}
                aria-label={zone.label}
                style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute w-9 h-9 sm:w-12 sm:h-12 rounded-full border-2 sm:border-3 flex items-center justify-center transition-all shadow-lg ${
                  showHighlight
                    ? 'bg-emerald-400 text-slate-950 border-white scale-115'
                    : isFound
                      ? 'bg-emerald-500/85 text-white border-white'
                      : 'bg-[#0B1221]/55 hover:bg-amber-400/90 text-white hover:text-slate-950 border-amber-300/90'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-current" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </div>

      {!feedback ? (
        <p className="text-center text-sm text-slate-300">
          Clique directement sur un des 5 ronds sur l’image !
        </p>
      ) : (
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= POSTER_TARGETS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const BOOK_STEPS = [
  {
    prompt: 'Regarde ces mots tout collés : « Lehérissondort ». Comment les écrire proprement ?',
    preview: 'Lehérissondort',
    options: [
      { id: 'spaced', label: 'Le hérisson dort' },
      { id: 'dashed', label: 'Lehérisson-dort' },
      { id: 'joined', label: 'Le hérissondort' },
    ],
    correctId: 'spaced',
    explanation: 'Bravo ! On appuie une seule fois sur la grande barre Espace entre chaque mot.',
  },
  {
    prompt: 'Tu écris une histoire sur la mer et les bateaux. Quelle image vas-tu ajouter sur la page ?',
    preview: 'Page 1 : « Le petit bateau glisse sur les vagues bleues. »',
    options: [
      { id: 'boat', label: 'Un voilier jaune sur la mer' },
      { id: 'tractor', label: 'Un tracteur dans un champ de maïs' },
      { id: 'pizza', label: 'Une grande pizza au fromage' },
    ],
    correctId: 'boat',
    explanation: 'Super ! L’image doit raconter la même histoire que le texte.',
  },
  {
    prompt: 'Tu veux écrire un joli titre sur une feuille toute blanche. Quelle couleur se lit le mieux ?',
    preview: 'Fond de la page : Blanc clair',
    options: [
      { id: 'yellow', label: 'Jaune très pâle sur blanc' },
      { id: 'navy', label: 'Bleu foncé bien net sur blanc' },
      { id: 'white', label: 'Blanc sur blanc' },
    ],
    correctId: 'navy',
    explanation: 'Oui ! Des lettres foncées sur une page claire sont très faciles à lire.',
  },
  {
    prompt: 'Tu as ajouté une petite fleur en dessin, mais elle cache les mots de ton histoire. Que fais-tu ?',
    preview: 'Fleur posée par-dessus le texte',
    options: [
      { id: 'move', label: 'Je déplace la fleur à côté du texte' },
      { id: 'keep', label: 'Je laisse la fleur cacher les mots' },
    ],
    correctId: 'move',
    explanation: 'Parfait ! Le texte et le dessin ont chacun leur place pour que tout reste lisible.',
  },
  {
    prompt: 'Ta belle page de livre est terminée ! Que fais-tu avant de fermer l’ordinateur ?',
    preview: 'Mon livre : « Le Petit Voilier »',
    options: [
      { id: 'save', label: 'Je clique sur Enregistrer pour ne pas la perdre' },
      { id: 'unplug', label: 'J’éteins l’écran directement sans rien garder' },
    ],
    correctId: 'save',
    explanation: 'Génial ! Enregistrer garde ton livre bien au chaud pour demain.',
  },
];

export function W3Ce1HistoireQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = BOOK_STEPS[idx];

  const handleChoose = (optId: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = optId === current.correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: current.explanation });
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= BOOK_STEPS.length) {
      onComplete(score, BOOK_STEPS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Page {idx + 1} sur {BOOK_STEPS.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.prompt, 'young')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 text-center font-display text-lg text-amber-200">
        {current.preview}
      </div>

      <div className="grid gap-3">
        {current.options.map((opt) => {
          const isTarget = feedback && opt.id === current.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`p-4 sm:p-5 rounded-2xl border text-left text-base font-semibold transition-colors ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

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
            <span>{idx + 1 >= BOOK_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
