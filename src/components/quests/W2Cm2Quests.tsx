import { useState } from 'react';
import { ArrowRight, BookMarked, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { isValidCitationOrder } from '../../utils/gameLogic';
import { playClick, playHint, playSuccess } from '../../utils/soundFx';

interface QuestProps {
  onStepAdvance: (nextStep: number, nextScore: number) => void;
  onComplete: (finalScore: number, maxScore: number) => void;
}

const DROITS_QUESTIONS = [
  {
    prompt: 'Tu réalises un diaporama pour la fête de l’école et tu veux mettre une chanson célèbre trouvée sur Internet.',
    options: [
      { id: 'libre', label: 'Je choisis plutôt une musique libre de droits (ex : Creative Commons) et je cite l’auteur' },
      { id: 'free', label: 'Si je la trouve gratuitement en streaming, elle appartient à tout le monde' },
    ],
    correctId: 'libre',
    explanation: 'Une œuvre protégée ne peut pas être réutilisée librement sans accord : les licences libres (Creative Commons) permettent de créer légalement en citant l’auteur.',
  },
  {
    prompt: 'Que signifie le symbole « CC BY » sous une photo trouvée sur Wikipédia / Vikidia ?',
    options: [
      { id: 'by', label: 'On peut la réutiliser à condition de mentionner le nom de son auteur' },
      { id: 'ban', label: 'Interdiction totale de la regarder à l’école' },
    ],
    correctId: 'by',
    explanation: '« BY » (Attribution) veut dire qu’on a le droit de partager et réutiliser l’image à condition d’écrire qui l’a créée.',
  },
  {
    prompt: 'Un camarade prend une photo de la classe entière et l’affiche sur un site public sans l’accord écrit des parents.',
    options: [
      { id: 'illegal', label: 'C’est interdit : même prise à l’école, une photo d’élèves nécessite l’autorisation des responsables légaux' },
      { id: 'school', label: 'À l’école, la loi sur les photos ne s’applique pas' },
    ],
    correctId: 'illegal',
    explanation: 'Le droit à l’image protège tous les mineurs, y compris à l’école : il faut une autorisation écrite des parents avant toute diffusion.',
  },
  {
    prompt: 'Quel élément est indispensable quand tu copies une phrase courte entre guillemets dans ton exposé ?',
    options: [
      { id: 'cite', label: 'Les guillemets et la source précise (auteur, titre et site)' },
      { id: 'color', label: 'Changer seulement la couleur de la police en bleu' },
    ],
    correctId: 'cite',
    explanation: 'Mettre entre guillemets + citer la source prouve ta rigueur et respecte le travail de l’auteur.',
  },
];

const CITATION_EXPECTED = ['Léo Martin', 'Les volcans d’Auvergne', 'Vikidia', 'Licence CC BY-SA'];
const CITATION_SHUFFLED = ['Vikidia', 'Licence CC BY-SA', 'Léo Martin', 'Les volcans d’Auvergne'];

export function W2Cm2DroitsQuest({ onStepAdvance, onComplete }: QuestProps) {
  const totalSteps = DROITS_QUESTIONS.length + 1;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosenCitation, setChosenCitation] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const isCitationStep = idx === DROITS_QUESTIONS.length;

  const handleChoose = (optId: string) => {
    if (feedback) return;
    const ok = optId === DROITS_QUESTIONS[idx].correctId;
    if (ok) {
      setScore((s) => s + 1);
      playSuccess();
    } else {
      playHint();
    }
    setFeedback({ correct: ok, message: DROITS_QUESTIONS[idx].explanation });
  };

  const handleAddPiece = (piece: string) => {
    if (feedback || chosenCitation.includes(piece)) return;
    playClick();
    const next = [...chosenCitation, piece];
    setChosenCitation(next);
    if (next.length === CITATION_EXPECTED.length) {
      const ok = isValidCitationOrder(next, CITATION_EXPECTED);
      if (ok) {
        setScore((s) => s + 1);
        playSuccess();
      } else {
        playHint();
      }
      setFeedback({
        correct: ok,
        message: 'Citation modèle : Auteur (Léo Martin) · Titre (Les volcans d’Auvergne) · Site (Vikidia) · Licence (CC BY-SA).',
      });
    }
  };

  const handleNext = () => {
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= totalSteps) {
      onComplete(score, totalSteps);
      return;
    }
    setFeedback(null);
    setChosenCitation([]);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
        <BookMarked className="w-4 h-4" aria-hidden="true" />
        <span>Dossier {idx + 1} sur {totalSteps}</span>
      </p>

      {!isCitationStep ? (
        <>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {DROITS_QUESTIONS[idx].prompt}
          </h2>
          <div className="grid gap-3">
            {DROITS_QUESTIONS[idx].options.map((opt) => {
              const isTarget = feedback && opt.id === DROITS_QUESTIONS[idx].correctId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleChoose(opt.id)}
                  className={`p-4 sm:p-5 rounded-2xl border text-left font-semibold transition-colors ${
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
        </>
      ) : (
        <div className="space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Construis une citation propre dans l’ordre : Auteur → Titre → Site → Licence
          </h2>

          <div className="p-4 rounded-2xl bg-[#0B1221] border border-white/15 min-h-[3.75rem] flex flex-wrap items-center gap-2">
            {chosenCitation.length === 0 ? (
              <span className="text-sm text-slate-400">
                Clique sur les étiquettes ci-dessous dans le bon ordre…
              </span>
            ) : (
              chosenCitation.map((part, i) => (
                <span key={part} className="inline-flex items-center gap-2 text-sm font-semibold text-amber-300">
                  {i > 0 && <span className="text-slate-500">·</span>}
                  <span>{part}</span>
                </span>
              ))
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {CITATION_SHUFFLED.map((piece) => {
              const picked = chosenCitation.includes(piece);
              return (
                <button
                  key={piece}
                  type="button"
                  disabled={picked || Boolean(feedback)}
                  onClick={() => handleAddPiece(piece)}
                  className={`p-3.5 rounded-xl border text-left font-semibold text-sm transition-colors ${
                    picked
                      ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                      : 'bg-[#1A2947] border-white/15 hover:border-amber-400 hover:bg-[#23365E] text-white'
                  }`}
                >
                  {piece}
                </button>
              );
            })}
          </div>

          {!feedback && chosenCitation.length > 0 && (
            <button
              type="button"
              onClick={() => setChosenCitation([])}
              className="text-xs font-semibold text-slate-300 hover:text-white underline underline-offset-4"
            >
              Recommencer l’ordre
            </button>
          )}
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
            <p className="text-sm font-medium">{feedback.message}</p>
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

const CYBER_MISSIONS = [
  {
    prompt: 'Dans un jeu en ligne, un joueur envoie plusieurs messages méchants et moqueurs à un élève de ta classe.',
    options: [
      { id: 'act', label: 'Garder une capture d’écran, bloquer/signaler le compte et prévenir un adulte' },
      { id: 'insult', label: 'Répondre par des insultes encore plus fortes pour le calmer' },
      { id: 'ignore', label: 'Ne rien faire et rigoler avec les autres' },
    ],
    correctId: 'act',
    explanation: 'Face au cyberharcèlement : on ne répond jamais par la colère, on garde des preuves (capture), on bloque/signale et on prévient un adulte.',
  },
  {
    prompt: 'Une petite application de lampe torche demande l’accès à tes contacts, ton micro et ta position GPS exacte.',
    options: [
      { id: 'refuse', label: 'Je refuse : une lampe torche n’a pas besoin de mes contacts ni de mon micro !' },
      { id: 'accept', label: 'J’accepte tout vite pour pouvoir l’utiliser' },
    ],
    correctId: 'refuse',
    explanation: 'Vérifier les permissions protège ta vie privée : n’accorde jamais des droits inutiles à une application.',
  },
  {
    prompt: 'Un message partagé par un ami annonce qu’une météorite va tomber sur l’école demain matin, sans aucun journal officiel cité.',
    options: [
      { id: 'check', label: 'Je vérifie d’abord sur des sources fiables avant de transférer pour ne pas propager une rumeur' },
      { id: 'forward', label: 'Je le transfère vite à tout le monde au cas où' },
    ],
    correctId: 'check',
    explanation: 'Relayer une fausse nouvelle crée de la peur inutilement : on vérifie toujours la source avant de partager.',
  },
  {
    prompt: 'Tu crées un profil sur un club de lecture jeunesse. Quel réglage de confidentialité choisir ?',
    options: [
      { id: 'friends', label: 'Profil visible uniquement par les membres ou amis approuvés' },
      { id: 'public', label: 'Profil public visible par toute la planète avec ma ville' },
    ],
    correctId: 'friends',
    explanation: 'Régler son profil en mode privé ou amis uniquement limite qui peut voir tes publications et t’écrire.',
  },
  {
    prompt: 'Tu utilises le même mot de passe sur 4 sites différents, et l’un des 4 sites se fait pirater.',
    options: [
      { id: 'unique', label: 'Les pirates risquent d’ouvrir mes 3 autres comptes : il faut un mot de passe unique par site' },
      { id: 'safe', label: 'Aucun souci si le mot de passe fait 8 lettres' },
    ],
    correctId: 'unique',
    explanation: 'Un mot de passe différent pour chaque compte important évite qu’une seule fuite mette tous tes comptes en danger.',
  },
];

export function W2Cm2CyberQuest({ onStepAdvance, onComplete }: QuestProps) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);

  const current = CYBER_MISSIONS[idx];

  const handleChoose = (optId: string) => {
    if (feedback) return;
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
    playClick();
    const nextIdx = idx + 1;
    if (nextIdx >= CYBER_MISSIONS.length) {
      onComplete(score, CYBER_MISSIONS.length);
      return;
    }
    setFeedback(null);
    setIdx(nextIdx);
    onStepAdvance(nextIdx, score);
  };

  return (
    <div className="space-y-5">
      <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
        <ShieldAlert className="w-4 h-4" aria-hidden="true" />
        <span>Mission {idx + 1} sur {CYBER_MISSIONS.length}</span>
      </p>

      <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
        {current.prompt}
      </h2>

      <div className="grid gap-3">
        {current.options.map((opt) => {
          const isTarget = feedback && opt.id === current.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => handleChoose(opt.id)}
              className={`p-4 sm:p-5 rounded-2xl border text-left font-semibold transition-colors ${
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
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 rounded-xl whitespace-nowrap self-end sm:self-center"
          >
            <span>{idx + 1 >= CYBER_MISSIONS.length ? 'Voir mon score' : 'Continuer'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
