import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Send,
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

interface PostcardHotspot {
  id: string;
  label: string;
  prompt: string;
  xPercent: number;
  yPercent: number;
  explanation: string;
}

const POSTCARD_HOTSPOTS: PostcardHotspot[] = [
  {
    id: 'recipient',
    label: 'L’image de l’ami à qui on écrit',
    prompt: 'Montre l’endroit en haut à gauche qui montre à quel ami tu écris ta carte !',
    xPercent: 18,
    yPercent: 22,
    explanation: 'Bravo ! On choisit d’abord le destinataire, c’est la personne qui va recevoir le message.',
  },
  {
    id: 'subject',
    label: 'Le ruban du titre du message',
    prompt: 'Où voit-on le petit titre tout en haut à droite qui annonce le sujet ?',
    xPercent: 84,
    yPercent: 13,
    explanation: 'Super ! Le titre (ou objet) dit tout de suite de quoi parle ta carte.',
  },
  {
    id: 'body',
    label: 'La grande feuille avec le crayon',
    prompt: 'Clique sur le grand papier jaune où on écrit les mots gentils avec le crayon !',
    xPercent: 54,
    yPercent: 54,
    explanation: 'Parfait ! C’est dans cette grande case qu’on écrit son texte pour son ami.',
  },
  {
    id: 'attachment',
    label: 'La photo du petit renard avec le trombone',
    prompt: 'Tu veux ajouter un dessin en cadeau. Montre la petite photo attachée avec un trombone !',
    xPercent: 16,
    yPercent: 76,
    explanation: 'Bien vu ! Le trombone montre qu’une image ou un dessin part avec le message.',
  },
  {
    id: 'send',
    label: 'L’avion en papier doré pour envoyer',
    prompt: 'Tout est prêt ! Sur quel bouton appuies-tu pour faire partir la carte ?',
    xPercent: 86,
    yPercent: 74,
    explanation: 'Génial ! L’avion en papier envoie ton message jusqu’à la boîte de ton ami.',
  },
];

export function W5Ce1CarteQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = POSTCARD_HOTSPOTS[idx];

  const handleSpotClick = (id: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = id === current.id;
    if (ok) {
      setScore((s) => s + 1);
      setFoundIds((prev) => [...prev, id]);
      playSuccess();
      setFeedback({ correct: true, message: current.explanation });
    } else {
      playHint();
      setFeedback({
        correct: false,
        message: `Regarde bien la carte : il fallait cliquer sur « ${current.label} ».`,
      });
    }
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= POSTCARD_HOTSPOTS.length) {
      onComplete(score, POSTCARD_HOTSPOTS.length);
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
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>Mission {idx + 1} sur {POSTCARD_HOTSPOTS.length}</span>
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
            src={ASSETS.w5Ce1Postcard}
            alt="Carte postale numérique illustrée avec destinataire, ruban de titre, feuille à écrire, image avec trombone et avion en papier"
            className="w-full h-full object-cover"
          />
          {POSTCARD_HOTSPOTS.map((spot) => {
            const isFound = foundIds.includes(spot.id);
            const showHighlight = feedback && spot.id === current.id;
            return (
              <button
                key={spot.id}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => handleSpotClick(spot.id)}
                aria-label={spot.label}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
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
          Clique sur un des 5 ronds posés sur la carte !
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
            <span>{idx + 1 >= POSTCARD_HOTSPOTS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const POLITE_MESSAGE_STEPS = [
  {
    prompt: 'Tu écris un petit mot à ta grand-mère sur la tablette. Par quel mot gentil commences-tu ?',
    options: [
      { id: 'bonjour', label: '« Bonjour Mamie, j’espère que tu vas bien ! »' },
      { id: 'order', label: '« ENVOIE MOI UNE PHOTO VITE !!! »' },
    ],
    correctId: 'bonjour',
    explanation: 'Bravo ! Un petit « Bonjour » rend toujours ton message très agréable à lire.',
  },
  {
    prompt: 'Tu as fini d’écrire ton message à ton cousin. Qu’ajoutes-tu tout en bas ?',
    options: [
      { id: 'sign', label: 'Mon prénom pour qu’il sache tout de suite qui lui écrit' },
      { id: 'nothing', label: 'Rien du tout, il n’a qu’à deviner' },
    ],
    correctId: 'sign',
    explanation: 'Exactement ! Signer avec son prénom aide la personne qui reçoit la lettre.',
  },
  {
    prompt: 'Avant d’appuyer sur le bouton Envoyer en CE1, que vaut-il mieux faire ?',
    options: [
      { id: 'adult', label: 'Relire le message et montrer à un parent ou au maître' },
      { id: 'rush', label: 'Envoyer les yeux fermés sans relire' },
    ],
    correctId: 'adult',
    explanation: 'Super ! Une fois parti, un message ne peut plus être repris : on relit toujours avec un adulte.',
  },
  {
    prompt: 'Ton copain Léo t’envoie son dessin de fusée. Quel message lui réponds-tu ?',
    options: [
      { id: 'kind', label: '« Merci Léo, ta fusée est super jolie ! »' },
      { id: 'mean', label: '« C’est nul, moi je dessine mieux. »' },
    ],
    correctId: 'kind',
    explanation: 'Oui ! Les mots gentils font plaisir, derrière un écran il y a de vrais amis.',
  },
  {
    prompt: 'Un inconnu que tu ne connais pas envoie un message bizarre dans ta boîte. Que fais-tu ?',
    options: [
      { id: 'tell', label: 'Je ne réponds pas et je préviens tout de suite un adulte' },
      { id: 'chat', label: 'Je lui réponds pour lui raconter où j’habite' },
    ],
    correctId: 'tell',
    explanation: 'Parfait ! On n’écrit jamais à un inconnu et on prévient toujours un adulte.',
  },
];

export function W5Ce1PoliQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = POLITE_MESSAGE_STEPS[idx];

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
    if (nextIdx >= POLITE_MESSAGE_STEPS.length) {
      onComplete(score, POLITE_MESSAGE_STEPS.length);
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
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Histoire {idx + 1} sur {POLITE_MESSAGE_STEPS.length}</span>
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

      <div className="grid gap-3">
        {current.options.map((opt) => {
          const isTarget = feedback && opt.id === current.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`p-5 rounded-2xl border text-left text-base font-semibold transition-colors ${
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
            <span>{idx + 1 >= POLITE_MESSAGE_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
