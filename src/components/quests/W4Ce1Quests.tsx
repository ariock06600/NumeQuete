import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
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

interface BrowserHotspot {
  id: string;
  label: string;
  prompt: string;
  xPercent: number;
  yPercent: number;
  explanation: string;
}

const BROWSER_HOTSPOTS: BrowserHotspot[] = [
  {
    id: 'search',
    label: 'La barre de recherche avec la loupe',
    prompt: 'Tu veux chercher une page sur les renards. Clique sur la loupe tout en haut !',
    xPercent: 52,
    yPercent: 20,
    explanation: 'Bravo ! La loupe sert à écrire un mot pour trouver de nouvelles pages.',
  },
  {
    id: 'link',
    label: 'Le bouton bleu du lien',
    prompt: 'Tu veux ouvrir la fiche du petit renard. Clique sur le gros bouton bleu avec la chaîne !',
    xPercent: 27,
    yPercent: 54,
    explanation: 'Super ! Un lien amène directement vers une autre page ou histoire.',
  },
  {
    id: 'video',
    label: 'Le bouton vert pour lancer la vidéo',
    prompt: 'Où appuies-tu pour regarder la petite vidéo de la jungle à droite ?',
    xPercent: 67,
    yPercent: 52,
    explanation: 'Parfait ! Le triangle vert lance la lecture de la vidéo ou d’un son.',
  },
  {
    id: 'close-ad',
    label: 'La croix rouge pour fermer la pub',
    prompt: 'Oh non, une boîte pour acheter un jouet gêne ! Où cliques-tu pour la fermer sans l’ouvrir ?',
    xPercent: 83,
    yPercent: 66,
    explanation: 'Bien vu ! La petite croix ferme la publicité sans tomber dans le piège.',
  },
  {
    id: 'back',
    label: 'La flèche jaune pour revenir en arrière',
    prompt: 'Tu veux retourner sur la page d’avant. Montre la flèche jaune en haut à gauche !',
    xPercent: 22,
    yPercent: 21,
    explanation: 'Génial ! La flèche Retour permet de revenir facilement si on s’est trompé de page.',
  },
];

export function W4Ce1BoussoleQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = BROWSER_HOTSPOTS[idx];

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
        message: `Regarde bien la tablette : il fallait cliquer sur « ${current.label} ».`,
      });
    }
  };

  const handleNext = () => {
    stopSpeaking();
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= BROWSER_HOTSPOTS.length) {
      onComplete(score, BROWSER_HOTSPOTS.length);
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
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Mission {idx + 1} sur {BROWSER_HOTSPOTS.length}</span>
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
            src={ASSETS.w4Ce1Browser}
            alt="Tablette illustrée avec barre de recherche loupe, flèche retour, bouton lien, bouton vidéo et fenêtre de pub avec croix"
            className="w-full h-full object-cover"
          />
          {BROWSER_HOTSPOTS.map((spot) => {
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
          Clique sur un des 5 ronds posés sur la tablette !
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
            <span>{idx + 1 >= BROWSER_HOTSPOTS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const AD_OR_INFO_STEPS = [
  {
    prompt: 'Tu cherches ce que mange la grenouille. Quelle boîte est une vraie aide pour apprendre ?',
    cardA: {
      id: 'ad',
      title: 'GAGNE UN ROBOT QUI BRILLE ! CLIQUE VITE ICI !',
      tag: 'Image qui clignote',
    },
    cardB: {
      id: 'info',
      title: 'La grenouille verte mange des mouches et des insectes.',
      tag: 'Encyclopédie des enfants',
    },
    correctId: 'info',
    explanation: 'Bravo ! La boîte qui répond vraiment à ta question est une vraie information, pas une réclame.',
  },
  {
    prompt: 'Une image dit : « ACHÈTE LES CHAUSSURES FUSÉES POUR COURIR À 100 KM/H ! ». Qu’est-ce que c’est ?',
    cardA: {
      id: 'ad',
      title: 'C’est une publicité qui veut vendre un objet',
      tag: 'Réclame',
    },
    cardB: {
      id: 'info',
      title: 'C’est une leçon de sport vraie pour les enfants',
      tag: 'Leçon de classe',
    },
    correctId: 'ad',
    explanation: 'Oui ! Les publicités exagèrent souvent pour donner envie d’acheter.',
  },
  {
    prompt: 'Oups ! En cherchant un dessin de chaton, une page inconnue avec plein de mots compliqués s’ouvre. Que fais-tu ?',
    cardA: {
      id: 'adult',
      title: 'Je n’appuie nulle part et j’appelle un adulte ou le maître',
      tag: 'Bon réflexe',
    },
    cardB: {
      id: 'click',
      title: 'Je clique sur tous les boutons pour voir ce que ça fait',
      tag: 'Risqué',
    },
    correctId: 'adult',
    explanation: 'Parfait ! Un adulte t’aide tout de suite à fermer la page sans danger.',
  },
  {
    prompt: 'Sur la liste des résultats, quel titre va le mieux t’aider pour ton cahier sur le hérisson ?',
    cardA: {
      id: 'learn',
      title: 'Le hérisson : où vit-il et comment passe-t-il l’hiver ?',
      tag: 'Pour les 6–8 ans',
    },
    cardB: {
      id: 'shop',
      title: 'Vente de peluches hérisson en promotion – 15 €',
      tag: 'Magasin en ligne',
    },
    correctId: 'learn',
    explanation: 'Super ! Lire le titre en entier évite de cliquer sur un magasin sans faire exprès.',
  },
  {
    prompt: 'Tu as trouvé une belle page sur les papillons. Comment faire si tu veux la retrouver demain ?',
    cardA: {
      id: 'fav',
      title: 'Je demande ou j’appuie sur l’étoile des favoris',
      tag: 'Garder la page',
    },
    cardB: {
      id: 'forget',
      title: 'J’éteins tout sans retenir le nom de la page',
      tag: 'On risque de la perdre',
    },
    correctId: 'fav',
    explanation: 'Génial ! L’étoile range tes pages préférées pour les rouvrir en un clic.',
  },
];

export function W4Ce1TriQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = AD_OR_INFO_STEPS[idx];

  const handleChoose = (choiceId: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = choiceId === current.correctId;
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
    if (nextIdx >= AD_OR_INFO_STEPS.length) {
      onComplete(score, AD_OR_INFO_STEPS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  const cards = [current.cardA, current.cardB];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Carte {idx + 1} sur {AD_OR_INFO_STEPS.length}</span>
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

      <div className="grid sm:grid-cols-2 gap-4">
        {cards.map((card) => {
          const isCorrect = feedback && card.id === current.correctId;
          return (
            <button
              key={card.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(card.id)}
              className={`p-5 sm:p-6 rounded-2xl border text-left transition-colors flex flex-col justify-between gap-3 ${
                isCorrect
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <span className="text-xs font-semibold text-amber-300">{card.tag}</span>
              <span className="font-display text-lg font-bold leading-snug">
                {card.title}
              </span>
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
            <span>{idx + 1 >= AD_OR_INFO_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
