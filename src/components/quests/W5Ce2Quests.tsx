import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Paperclip,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  playClick,
  playHint,
  playSuccess,
  speakFrench,
  stopSpeaking,
} from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const EMAIL_DRAFT_STEPS = [
  {
    prompt: 'Tu envoies un message à ta maîtresse pour la sortie au zoo. Quel « Objet » est le plus clair ?',
    preview: 'À : maitresse.ce2@ecole.fr',
    options: [
      { id: 'clear', label: 'Objet : Autorisation pour la sortie au zoo de jeudi' },
      { id: 'vague', label: 'Objet : coucou' },
      { id: 'empty', label: 'Objet : (laisser la ligne vide)' },
    ],
    correctId: 'clear',
    explanation: 'Bravo ! Un objet précis explique en 5 ou 6 mots de quoi parle le message avant même de l’ouvrir.',
  },
  {
    prompt: 'Quel texte montre une vraie politesse sans crier sur son camarade ?',
    preview: 'Objet : Matériel pour notre affiche',
    options: [
      { id: 'polite', label: '« Bonjour Sam, peux-tu apporter tes feutres demain ? Merci, Maya. »' },
      { id: 'caps', label: '« SALUT APPORTE TES FEUTRES TOUT DE SUITE !!! »' },
    ],
    correctId: 'polite',
    explanation: 'Exact ! Écrire tout en MAJUSCULES donne l’impression de crier dans un message.',
  },
  {
    prompt: 'Tu veux écrire au club de basket : « club.basket@sport.fr ». Regarde bien les 2 adresses et clique sur la bonne :',
    preview: 'Vérifie le signe @ et le point !',
    options: [
      { id: 'good', label: 'club.basket@sport.fr' },
      { id: 'bad', label: 'club.basket.sport.fr' },
    ],
    correctId: 'good',
    explanation: 'Parfait ! Une adresse électronique contient toujours le signe @ (arobase) et un point (.fr, .org…).',
  },
  {
    prompt: 'Ton amie t’écrit un message mais tu es fâché contre elle après la récréation. Que vaut-il mieux faire ?',
    preview: 'Brouillon en cours...',
    options: [
      { id: 'wait', label: 'Attendre d’être calme et lui parler gentiment en vrai ou avec un message posé' },
      { id: 'angry', label: 'Écrire un message plein de mots méchants tout de suite' },
    ],
    correctId: 'wait',
    explanation: 'Très juste ! Les écrits restent : on ne répond jamais sous le coup de la colère.',
  },
  {
    prompt: 'Avant de cliquer sur « Envoyer », quelle petite vérification fais-tu toujours ?',
    preview: 'Dernier coup d’œil avant le départ',
    options: [
      { id: 'check', label: 'Vérifier destinataire, objet, fautes et signature' },
      { id: 'double', label: 'Cliquer dix fois très vite sur Envoyer' },
    ],
    correctId: 'check',
    explanation: 'Génial ! Ce contrôle en 5 secondes évite presque toutes les erreurs de courrier.',
  },
];

export function W5Ce2MessageQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = EMAIL_DRAFT_STEPS[idx];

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
    if (nextIdx >= EMAIL_DRAFT_STEPS.length) {
      onComplete(score, EMAIL_DRAFT_STEPS.length);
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
            <span>Courrier {idx + 1} sur {EMAIL_DRAFT_STEPS.length}</span>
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

      <div className="p-3.5 rounded-xl bg-[#0B1221] border border-white/15 font-mono text-xs sm:text-sm text-sky-300">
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
            <span>{idx + 1 >= EMAIL_DRAFT_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

const ATTACHMENT_STEPS = [
  {
    prompt: 'Tu écris : « Bonjour, voici la photo de notre château en Lego ! » Quel fichier attaches-tu avec le trombone ?',
    files: [
      { id: 'photo', name: 'chateau_lego.jpg', hint: 'Photo prise avec la tablette' },
      { id: 'poem', name: 'poesie_printemps.odt', hint: 'Texte de lecture' },
      { id: 'song', name: 'chanson_classe.mp3', hint: 'Enregistrement audio' },
    ],
    correctId: 'photo',
    explanation: 'Bravo ! Le fichier .jpg est bien la photo du château à joindre avec le trombone.',
  },
  {
    prompt: 'Quel petit dessin montre dans une messagerie qu’on peut attacher une « pièce jointe » ?',
    files: [
      { id: 'clip', name: 'Le trombone', hint: 'Sert à accrocher un fichier au message' },
      { id: 'trash', name: 'La poubelle', hint: 'Sert à jeter un brouillon' },
      { id: 'print', name: 'L’imprimante', hint: 'Sert à sortir sur papier' },
    ],
    correctId: 'clip',
    explanation: 'Exact ! Comme un vrai trombone sur une feuille, il attache un fichier au courrier.',
  },
  {
    prompt: 'Oh ! Regarde le message de Léo : « Voici mon poème sur les nuages ! » mais il n’y a rien sous le trombone. Que manque-t-il ?',
    files: [
      { id: 'forgot', name: 'Léo a oublié de joindre le fichier du poème', hint: 'Erreur fréquente avant Envoyer' },
      { id: 'wifi', name: 'Le poème est trop lourd pour la planète', hint: 'Un texte pèse tout petit' },
    ],
    correctId: 'forgot',
    explanation: 'Bien vu ! Oublier la pièce jointe après avoir écrit « voici... » arrive souvent quand on ne vérifie pas.',
  },
  {
    prompt: 'Tu veux envoyer le dessin de ton animal préféré à ton papy. Quel nom de fichier aide papy à savoir ce que c’est ?',
    files: [
      { id: 'clear', name: 'dessin_renard_emma.png', hint: 'Nom précis sans accent ni espace' },
      { id: 'messy', name: 'IMG_998271.png', hint: 'Numéro qui ne veut rien dire' },
    ],
    correctId: 'clear',
    explanation: 'Parfait ! Un nom propre aide celui qui reçoit le colis à le reconnaître.',
  },
  {
    prompt: 'Une personne inconnue t’envoie un fichier mystère nommé « jeu_surprise_gratuit ». Que fais-tu ?',
    files: [
      { id: 'refuse', name: 'Je ne l’ouvre jamais et j’appelle un adulte', hint: 'Réflexe sécurité' },
      { id: 'open', name: 'Je double-clique dessus tout de suite par curiosité', hint: 'Danger pour l’ordinateur' },
    ],
    correctId: 'refuse',
    explanation: 'Génial ! On n’ouvre jamais une pièce jointe envoyée par un inconnu.',
  },
];

export function W5Ce2ColisQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const current = ATTACHMENT_STEPS[idx];

  const handleChoose = (fileId: string) => {
    if (feedback) return;
    stopSpeaking();
    const ok = fileId === current.correctId;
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
    if (nextIdx >= ATTACHMENT_STEPS.length) {
      onComplete(score, ATTACHMENT_STEPS.length);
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
            <Paperclip className="w-4 h-4" aria-hidden="true" />
            <span>Colis {idx + 1} sur {ATTACHMENT_STEPS.length}</span>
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
        {current.files.map((file) => {
          const isTarget = feedback && file.id === current.correctId;
          return (
            <button
              key={file.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(file.id)}
              className={`p-4 rounded-2xl border text-left transition-colors flex items-center justify-between gap-4 ${
                isTarget
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
              }`}
            >
              <div>
                <p className="font-display text-base sm:text-lg font-bold">{file.name}</p>
                <p className="text-xs text-slate-300">{file.hint}</p>
              </div>
              <Paperclip className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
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
            <span>{idx + 1 >= ATTACHMENT_STEPS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
