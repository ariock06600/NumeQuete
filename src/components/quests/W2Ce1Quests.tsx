import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  ThumbsUp,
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

const CARE_ZONES: Array<{
  id: string;
  label: string;
  prompt: string;
  xPercent: number;
  yPercent: number;
  isSafe: boolean;
  explanation: string;
}> = [
  {
    id: 'juice',
    label: 'Le verre de jus renversé près de la machine',
    prompt: 'Regarde le rond sur le dessin : un verre de jus posé juste à côté de l’imprimante. Est-ce une bonne idée ?',
    xPercent: 15,
    yPercent: 78,
    isSafe: false,
    explanation: 'Danger ! L’eau et le jus abîment les appareils électriques. On garde les boissons loin du bureau.',
  },
  {
    id: 'keyboard',
    label: 'Des mains sales sur le clavier',
    prompt: 'Regarde le clavier plein de traces de chocolat. Est-ce un bon geste pour l’ordinateur ?',
    xPercent: 50,
    yPercent: 79,
    isSafe: false,
    explanation: 'Non ! Il faut toujours avoir les mains propres et sèches avant de toucher le clavier.',
  },
  {
    id: 'popup',
    label: 'Une fenêtre "Cadeau Surprise" qui clignote',
    prompt: 'Une drôle de fenêtre apparaît toute seule pour promettre un cadeau. Tu cliques tout seul dessus ?',
    xPercent: 50,
    yPercent: 36,
    isSafe: false,
    explanation: 'Jamais tout seul ! Quand une fenêtre bizarre apparaît, on appelle un adulte (maîtresse, maître ou parent).',
  },
  {
    id: 'mouse',
    label: 'La souris posée doucement sur son tapis',
    prompt: 'Regarde la souris bien posée à plat sur son tapis vert. Est-ce un bon geste ?',
    xPercent: 76,
    yPercent: 80,
    isSafe: true,
    explanation: 'Oui ! Poser la souris doucement sur son tapis évite de l’abîmer ou de la faire tomber.',
  },
  {
    id: 'plug',
    label: 'Des fils bien rangés sur la multiprise',
    prompt: 'Regarde les fils branchés calmement sur le côté sans tirer dessus. Est-ce un bon geste ?',
    xPercent: 88,
    yPercent: 63,
    isSafe: true,
    explanation: 'Oui ! On ne tire jamais sur les fils avec force et on laisse un adulte toucher aux prises électriques.',
  },
];

export function W2Ce1SoinQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = CARE_ZONES[idx];

  const handleAnswer = (answeredSafe: boolean) => {
    if (feedback) return;
    stopSpeaking();
    const ok = answeredSafe === current.isSafe;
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
    if (nextIdx >= CARE_ZONES.length) {
      onComplete(score, CARE_ZONES.length);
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
            Image {idx + 1} sur {CARE_ZONES.length}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.prompt)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-white/20 bg-white p-1.5 shadow-xl aspect-[16/9] max-w-xl mx-auto">
        <div className="relative w-full h-full rounded-xl overflow-hidden">
          <IllustratedImage
            src={ASSETS.ce1CareDesk}
            alt="Bureau d'école avec verre renversé, clavier sale, fenêtre cadeau, souris et prise"
            className="w-full h-full object-cover"
          />
          {CARE_ZONES.map((zone, zIndex) => {
            const isActive = zIndex === idx;
            return (
              <div
                key={zone.id}
                style={{ left: `${zone.xPercent}%`, top: `${zone.yPercent}%` }}
                aria-hidden="true"
                className={`-translate-x-1/2 -translate-y-1/2 absolute rounded-full flex items-center justify-center font-display font-bold transition-all ${
                  isActive
                    ? 'w-9 h-9 sm:w-11 sm:h-11 bg-amber-400 text-slate-950 border-3 sm:border-4 border-white shadow-xl scale-110'
                    : 'w-6 h-6 sm:w-7 sm:h-7 bg-[#131E36]/75 text-slate-300 border border-white/60 text-[11px] sm:text-xs'
                }`}
              >
                {zIndex + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => handleAnswer(true)}
          className="flex items-center justify-center gap-2.5 px-5 py-3.5 text-base font-bold rounded-2xl bg-[#1A2947] border border-emerald-400/40 hover:border-emerald-400 hover:bg-emerald-500/15 text-white transition-colors"
        >
          <ThumbsUp className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          <span>C’est un bon geste !</span>
        </button>
        <button
          type="button"
          disabled={Boolean(feedback)}
          onClick={() => handleAnswer(false)}
          className="flex items-center justify-center gap-2.5 px-5 py-3.5 text-base font-bold rounded-2xl bg-[#1A2947] border border-amber-400/40 hover:border-amber-400 hover:bg-amber-500/15 text-white transition-colors"
        >
          <AlertTriangle className="w-5 h-5 text-amber-300" aria-hidden="true" />
          <span>Attention, danger !</span>
        </button>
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= CARE_ZONES.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const GENTIL_SCENARIOS = [
  {
    prompt: 'Ton camarade Léo a oublié de fermer son dessin sur l’ordinateur de la classe. Que fais-tu ?',
    options: [
      { id: 'draw', label: 'J’ajoute des gribouillis rigolos sur son dessin sans lui dire' },
      { id: 'ask', label: 'Je n’y touche pas et je préviens Léo ou la maîtresse' },
      { id: 'delete', label: 'Je mets son dessin à la poubelle' },
    ],
    correctId: 'ask',
    explanation: 'Bravo ! On respecte toujours le travail des autres et on ne modifie jamais ce qui ne nous appartient pas.',
  },
  {
    prompt: 'Tu travailles à deux avec Mia sur la même tablette. Mia veut aussi choisir la couleur du château.',
    options: [
      { id: 'share', label: 'On choisit chacun notre tour pour travailler ensemble' },
      { id: 'hide', label: 'Je garde la tablette tout seul jusqu’à la récréation' },
    ],
    correctId: 'share',
    explanation: 'Super ! À deux sur un écran, on partage et on écoute les idées de son camarade.',
  },
  {
    prompt: 'Sur la messagerie de la classe, tu veux laisser un mot sous l’histoire écrite par Sam.',
    options: [
      { id: 'kind', label: '« Bravo Sam, j’ai beaucoup aimé ton dragon ! »' },
      { id: 'mean', label: '« Ton histoire est nulle, il y a des fautes. »' },
    ],
    correctId: 'kind',
    explanation: 'Oui ! Derrière chaque écran, il y a une vraie personne qui a des sentiments : on reste poli et gentil.',
  },
  {
    prompt: 'Tu vois une photo bizarre ou un mot qui te fait peur sur la tablette.',
    options: [
      { id: 'adult', label: 'J’appelle tout de suite un adulte de confiance' },
      { id: 'secret', label: 'Je garde le secret et je clique partout pour voir' },
    ],
    correctId: 'adult',
    explanation: 'Excellent réflexe ! Un parent ou un enseignant saura tout de suite t’aider et fermer ce qui gêne.',
  },
  {
    prompt: 'L’heure de la fin du jeu arrive : les autres élèves arrivent dans la salle informatique.',
    options: [
      { id: 'clean', label: 'Je range la souris et le casque proprement pour le suivant' },
      { id: 'leave', label: 'Je laisse tout en désordre et je cours dehors' },
    ],
    correctId: 'clean',
    explanation: 'Parfait ! Laisser le bureau bien rangé montre que tu respectes le matériel et les autres élèves.',
  },
];

export function W2Ce1GentilQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = GENTIL_SCENARIOS[idx];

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
    if (nextIdx >= GENTIL_SCENARIOS.length) {
      onComplete(score, GENTIL_SCENARIOS.length);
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
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
            <span>Histoire {idx + 1} sur {GENTIL_SCENARIOS.length}</span>
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {current.prompt}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => speakFrench(current.prompt)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-amber-300 bg-[#1A2947] hover:bg-[#23365E] border border-amber-400/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>Écouter</span>
        </button>
      </div>

      <div className="grid gap-3 pt-1">
        {current.options.map((opt) => {
          const isTarget = feedback && opt.id === current.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`p-4 sm:p-5 rounded-2xl border text-left text-base font-semibold transition-colors flex items-center gap-3 ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <ShieldCheck className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>{opt.label}</span>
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
            <span>{idx + 1 >= GENTIL_SCENARIOS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
